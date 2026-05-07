import { useState, useCallback, useEffect } from 'react';
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useEmpresaContext } from '../contextos/EmpresaContext';
import { useNotificacaoContext } from '../contextos/NotificacaoContext';

export function useFinanceiro() {
  const [despesas, setDespesas] = useState([]);
  const [receitas, setReceitas] = useState([]);
  const [metricas, setMetricas] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);
  const { empresaId } = useEmpresaContext();
  const { sucesso, erro: erroNotif } = useNotificacaoContext();

  // Carregar dados financeiros
  const carregarFinanceiro = useCallback(async () => {
    if (!empresaId) return;

    try {
      setCarregando(true);
      setErro(null);

      // Carregar despesas
      const qDespesas = query(
        collection(db, 'despesas'),
        where('empresaId', '==', empresaId),
        orderBy('data', 'desc')
      );
      const snapshotDespesas = await getDocs(qDespesas);
      const dadosDespesas = snapshotDespesas.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setDespesas(dadosDespesas);

      // Carregar receitas (transações pagas)
      const qReceitas = query(
        collection(db, 'transacoes'),
        where('empresaId', '==', empresaId),
        where('status', '==', 'pago'),
        orderBy('createdAt', 'desc')
      );
      const snapshotReceitas = await getDocs(qReceitas);
      const dadosReceitas = snapshotReceitas.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setReceitas(dadosReceitas);
    } catch (erro) {
      setErro(erro.message);
      erroNotif(`Erro ao carregar dados financeiros: ${erro.message}`);
      console.error('Erro ao carregar financeiro:', erro);
    } finally {
      setCarregando(false);
    }
  }, [empresaId, erroNotif]);

  useEffect(() => {
    carregarFinanceiro();
  }, [carregarFinanceiro]);

  // Calcular todas as métricas
  const calcularMetricas = useCallback(() => {
    const totalReceitas = receitas.reduce((acc, r) => acc + (r.total || 0), 0);
    const totalDespesas = despesas.reduce((acc, d) => acc + (d.valor || 0), 0);
    const lucroLiquido = totalReceitas - totalDespesas;
    const marginemLucro = totalReceitas > 0 ? ((lucroLiquido / totalReceitas) * 100).toFixed(2) : 0;

    // Agrupar despesas por categoria
    const despesasPorCategoria = {};
    despesas.forEach(d => {
      const cat = d.categoria || 'Sem categoria';
      despesasPorCategoria[cat] = (despesasPorCategoria[cat] || 0) + (d.valor || 0);
    });

    // Agrupar receitas por serviço/produto
    const receItasPorTipo = {};
    receitas.forEach(r => {
      if (r.items && Array.isArray(r.items)) {
        r.items.forEach(item => {
          const tipo = item.nome || 'Serviço';
          receItasPorTipo[tipo] = (receItasPorTipo[tipo] || 0) + (item.precoVenda || 0) * (item.qtd || 1);
        });
      }
    });

    const novasMetricas = {
      totalReceitas,
      totalDespesas,
      lucroLiquido,
      marginemLucro,
      despesasPorCategoria,
      receItasPorTipo,
      numReceitas: receitas.length,
      numDespesas: despesas.length,
      ticketMedioReceitas: receitas.length > 0 ? (totalReceitas / receitas.length).toFixed(2) : 0,
      ticketMedioDespesas: despesas.length > 0 ? (totalDespesas / despesas.length).toFixed(2) : 0
    };

    setMetricas(novasMetricas);
    return novasMetricas;
  }, [receitas, despesas]);

  useEffect(() => {
    calcularMetricas();
  }, [calcularMetricas]);

  // Adicionar despesa
  const adicionarDespesa = useCallback(async (dados) => {
    if (!empresaId) {
      setErro('Empresa não identificada');
      return null;
    }

    try {
      setErro(null);
      const novaDespesa = {
        ...dados,
        empresaId,
        data: dados.data || new Date(),
        createdAt: new Date()
      };

      const docRef = await addDoc(collection(db, 'despesas'), novaDespesa);
      const despesaCriada = { id: docRef.id, ...novaDespesa };

      setDespesas(prev => [despesaCriada, ...prev]);
      sucesso('Despesa adicionada com sucesso!');
      calcularMetricas();

      return despesaCriada;
    } catch (erro) {
      setErro(erro.message);
      erroNotif(`Erro ao adicionar despesa: ${erro.message}`);
      console.error('Erro ao adicionar despesa:', erro);
      return null;
    }
  }, [empresaId, sucesso, erroNotif, calcularMetricas]);

  // Calcular fluxo de caixa por período
  const calcularFluxoPorPeriodo = useCallback((dataInicio, dataFim) => {
    const receitasPeriodo = receitas.filter(r => {
      const data = r.createdAt?.toDate?.() || new Date(r.createdAt);
      return data >= dataInicio && data <= dataFim;
    });

    const despesasPeriodo = despesas.filter(d => {
      const data = d.data?.toDate?.() || new Date(d.data);
      return data >= dataInicio && data <= dataFim;
    });

    const totalRec = receitasPeriodo.reduce((acc, r) => acc + (r.total || 0), 0);
    const totalDesp = despesasPeriodo.reduce((acc, d) => acc + (d.valor || 0), 0);

    return {
      totalReceitas: totalRec,
      totalDespesas: totalDesp,
      saldo: totalRec - totalDesp,
      numReceitas: receitasPeriodo.length,
      numDespesas: despesasPeriodo.length
    };
  }, [receitas, despesas]);

  // Calcular média mensal
  const calcularMediaMensal = useCallback(() => {
    if (receitas.length === 0) return 0;
    
    // Agrupar por mês
    const porMes = {};
    receitas.forEach(r => {
      const data = r.createdAt?.toDate?.() || new Date(r.createdAt);
      const mes = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;
      porMes[mes] = (porMes[mes] || 0) + (r.total || 0);
    });

    const valores = Object.values(porMes);
    return valores.length > 0 ? (valores.reduce((a, b) => a + b, 0) / valores.length).toFixed(2) : 0;
  }, [receitas]);

  return {
    receitas,
    despesas,
    metricas,
    carregando,
    erro,
    carregarFinanceiro,
    adicionarDespesa,
    calcularMetricas,
    calcularFluxoPorPeriodo,
    calcularMediaMensal
  };
}
