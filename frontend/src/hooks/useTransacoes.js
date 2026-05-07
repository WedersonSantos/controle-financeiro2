import { useState, useCallback, useEffect } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  doc,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useEmpresaContext } from '../contextos/EmpresaContext';
import { useNotificacaoContext } from '../contextos/NotificacaoContext';

export function useTransacoes() {
  const [transacoes, setTransacoes] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);
  const { empresaId } = useEmpresaContext();
  const { sucesso, erro: erroNotif } = useNotificacaoContext();

  // Carregar transações da empresa
  const carregarTransacoes = useCallback(async () => {
    if (!empresaId) return;

    try {
      setCarregando(true);
      setErro(null);
      const q = query(
        collection(db, 'transacoes'),
        where('empresaId', '==', empresaId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const dados = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTransacoes(dados);
    } catch (erro) {
      setErro(erro.message);
      erroNotif(`Erro ao carregar transações: ${erro.message}`);
      console.error('Erro ao carregar transações:', erro);
    } finally {
      setCarregando(false);
    }
  }, [empresaId, erroNotif]);

  useEffect(() => {
    carregarTransacoes();
  }, [carregarTransacoes]);

  // Criar nova transação
  const criarTransacao = useCallback(async (dadosTransacao) => {
    if (!empresaId) {
      setErro('Empresa não identificada');
      return null;
    }

    try {
      setErro(null);
      const novaTransacao = {
        ...dadosTransacao,
        empresaId,
        status: dadosTransacao.status || 'pendente',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const docRef = await addDoc(collection(db, 'transacoes'), novaTransacao);
      const transacaoCriada = { id: docRef.id, ...novaTransacao };

      setTransacoes(prev => [transacaoCriada, ...prev]);
      sucesso('Transação criada com sucesso!');

      return transacaoCriada;
    } catch (erro) {
      setErro(erro.message);
      erroNotif(`Erro ao criar transação: ${erro.message}`);
      console.error('Erro ao criar transação:', erro);
      return null;
    }
  }, [empresaId, sucesso, erroNotif]);

  // Atualizar transação
  const atualizarTransacao = useCallback(async (transacaoId, dadosAtualizados) => {
    try {
      setErro(null);
      const transacaoRef = doc(db, 'transacoes', transacaoId);
      const dadosComTimestamp = {
        ...dadosAtualizados,
        updatedAt: new Date()
      };

      await updateDoc(transacaoRef, dadosComTimestamp);

      setTransacoes(prev =>
        prev.map(transacao =>
          transacao.id === transacaoId
            ? { ...transacao, ...dadosComTimestamp }
            : transacao
        )
      );

      sucesso('Transação atualizada com sucesso!');
      return true;
    } catch (erro) {
      setErro(erro.message);
      erroNotif(`Erro ao atualizar transação: ${erro.message}`);
      console.error('Erro ao atualizar transação:', erro);
      return false;
    }
  }, [sucesso, erroNotif]);

  // Deletar transação
  const deletarTransacao = useCallback(async (transacaoId) => {
    try {
      setErro(null);
      await deleteDoc(doc(db, 'transacoes', transacaoId));

      setTransacoes(prev => prev.filter(t => t.id !== transacaoId));
      sucesso('Transação deletada com sucesso!');

      return true;
    } catch (erro) {
      setErro(erro.message);
      erroNotif(`Erro ao deletar transação: ${erro.message}`);
      console.error('Erro ao deletar transação:', erro);
      return false;
    }
  }, [sucesso, erroNotif]);

  // Calcular totais e estatísticas
  const calcularEstatisticas = useCallback(() => {
    if (transacoes.length === 0) {
      return {
        totalVendas: 0,
        totalReceita: 0,
        totalLucro: 0,
        ticketMedio: 0,
        vendidoHoje: 0,
        pendentes: 0
      };
    }

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const totalReceita = transacoes.reduce((acc, t) => acc + (t.total || 0), 0);
    const totalLucro = transacoes.reduce((acc, t) => acc + (t.lucroTotal || 0), 0);
    const vendidoHoje = transacoes
      .filter(t => {
        const dataTrans = new Date(t.createdAt?.toDate?.() || t.createdAt);
        dataTrans.setHours(0, 0, 0, 0);
        return dataTrans.getTime() === hoje.getTime();
      })
      .reduce((acc, t) => acc + (t.total || 0), 0);
    const pendentes = transacoes.filter(t => t.status === 'pendente').length;
    const ticketMedio = totalReceita / transacoes.length;

    return {
      totalVendas: transacoes.length,
      totalReceita,
      totalLucro,
      ticketMedio,
      vendidoHoje,
      pendentes,
      taxaMargem: totalReceita > 0 ? (totalLucro / totalReceita * 100).toFixed(2) : 0
    };
  }, [transacoes]);

  // Filtrar transações por período
  const filtrarPorPeriodo = useCallback((dataInicio, dataFim) => {
    return transacoes.filter(t => {
      const data = t.createdAt?.toDate?.() || new Date(t.createdAt);
      return data >= dataInicio && data <= dataFim;
    });
  }, [transacoes]);

  return {
    transacoes,
    carregando,
    erro,
    carregarTransacoes,
    criarTransacao,
    atualizarTransacao,
    deletarTransacao,
    calcularEstatisticas,
    filtrarPorPeriodo
  };
}
