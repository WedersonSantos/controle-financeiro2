import { useCallback, useMemo } from 'react';
import { useTransacoes } from './useTransacoes';
import { useClientes } from './useClientes';
import { useFinanceiro } from './useFinanceiro';

export function useAnalytics() {
  const { transacoes, calcularEstatisticas: statsTransacoes } = useTransacoes();
  const { clientes, calcularEstatisticas: statsClientes } = useClientes();
  const { receitas, despesas, metricas } = useFinanceiro();

  // Calcular estatísticas gerais
  const estatisticasGerais = useMemo(() => {
    const statsT = statsTransacoes();
    const statsC = statsClientes();

    return {
      vendas: statsT,
      clientes: statsC,
      financeiro: metricas
    };
  }, [statsTransacoes, statsClientes, metricas]);

  // Identificar produto/serviço mais vendido
  const produtoMaisVendido = useCallback(() => {
    if (transacoes.length === 0) return null;

    const itensMap = {};
    transacoes.forEach(t => {
      if (t.items && Array.isArray(t.items)) {
        t.items.forEach(item => {
          const chave = item.nome || item.id;
          itensMap[chave] = {
            nome: item.nome,
            quantidade: (itensMap[chave]?.quantidade || 0) + (item.qtd || 1),
            receita: (itensMap[chave]?.receita || 0) + (item.precoVenda * (item.qtd || 1)),
            lucro: (itensMap[chave]?.lucro || 0) + ((item.precoVenda - item.precoCusto) * (item.qtd || 1))
          };
        });
      }
    });

    return Object.values(itensMap).reduce((prev, atual) =>
      (atual.quantidade > prev.quantidade) ? atual : prev, Object.values(itensMap)[0]
    );
  }, [transacoes]);

  // Identificar cliente mais lucrativo
  const clienteMaisLucrativo = useCallback(() => {
    if (clientes.length === 0) return null;
    return clientes.reduce((prev, atual) =>
      (atual.totalGastos || 0) > (prev.totalGastos || 0) ? atual : prev
    );
  }, [clientes]);

  // Calcular desvio padrão de lucro
  const calcularDesvioPadrao = useCallback(() => {
    if (transacoes.length < 2) return 0;

    const lucros = transacoes.map(t => t.lucroTotal || 0);
    const media = lucros.reduce((a, b) => a + b, 0) / lucros.length;
    const variancia = lucros.reduce((acc, val) => acc + Math.pow(val - media, 2), 0) / lucros.length;
    
    return Math.sqrt(variancia).toFixed(2);
  }, [transacoes]);

  // Detectar vendas anormais (fora do padrão)
  const vendidosAnormais = useCallback(() => {
    if (transacoes.length < 3) return [];

    const lucros = transacoes.map(t => t.lucroTotal || 0);
    const media = lucros.reduce((a, b) => a + b, 0) / lucros.length;
    const desvioPadrao = parseFloat(calcularDesvioPadrao());

    return transacoes.filter(t => {
      const desvioZ = Math.abs((t.lucroTotal - media) / desvioPadrao);
      return desvioZ > 2; // Fora de 2 desvios padrão
    });
  }, [transacoes, calcularDesvioPadrao]);

  // Frequência de lucro/prejuízo
  const frequenciaLucroPrejuizo = useCallback(() => {
    const lucros = [];
    const prejuizos = [];
    const equilibrio = [];

    transacoes.forEach(t => {
      const lucro = t.lucroTotal || 0;
      if (lucro > 100) {
        lucros.push(t);
      } else if (lucro < -100) {
        prejuizos.push(t);
      } else {
        equilibrio.push(t);
      }
    });

    return {
      lucros: lucros.length,
      prejuizos: prejuizos.length,
      equilibrio: equilibrio.length,
      percentualLucros: ((lucros.length / transacoes.length) * 100).toFixed(2),
      percentualPrejuizos: ((prejuizos.length / transacoes.length) * 100).toFixed(2)
    };
  }, [transacoes]);

  // Análise de tendência mensal
  const tendenciaMensal = useCallback(() => {
    const meses = {};
    
    receitas.forEach(r => {
      const data = r.createdAt?.toDate?.() || new Date(r.createdAt);
      const mes = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;
      
      if (!meses[mes]) {
        meses[mes] = { receita: 0, despesa: 0, lucro: 0 };
      }
      meses[mes].receita += r.total || 0;
      meses[mes].lucro += r.lucroTotal || 0;
    });

    despesas.forEach(d => {
      const data = d.data?.toDate?.() || new Date(d.data);
      const mes = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;
      
      if (!meses[mes]) {
        meses[mes] = { receita: 0, despesa: 0, lucro: 0 };
      }
      meses[mes].despesa += d.valor || 0;
      meses[mes].lucro -= (d.valor || 0);
    });

    return Object.entries(meses)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([mes, dados]) => ({
        mes,
        ...dados
      }));
  }, [receitas, despesas]);

  // Matriz de risco de inadimplência
  const riscoInadimplencia = useCallback(() => {
    const pendentes = transacoes.filter(t => t.status === 'pendente');
    const atraso = pendentes.filter(t => {
      const data = t.createdAt?.toDate?.() || new Date(t.createdAt);
      const diasAtraso = Math.floor((new Date() - data) / (1000 * 60 * 60 * 24));
      return diasAtraso > 30;
    });

    return {
      totalPendente: pendentes.reduce((acc, t) => acc + (t.total || 0), 0),
      quantidade: pendentes.length,
      emAtraso: atraso.length,
      percentualAtraso: ((atraso.length / pendentes.length) * 100).toFixed(2),
      taxaInadimplencia: ((atraso.length / transacoes.length) * 100).toFixed(2)
    };
  }, [transacoes]);

  return {
    estatisticasGerais,
    produtoMaisVendido: produtoMaisVendido(),
    clienteMaisLucrativo: clienteMaisLucrativo(),
    desvioPadrao: calcularDesvioPadrao(),
    vendidosAnormais: vendidosAnormais(),
    frequenciaLucroPrejuizo: frequenciaLucroPrejuizo(),
    tendenciaMensal: tendenciaMensal(),
    riscoInadimplencia: riscoInadimplencia()
  };
}
