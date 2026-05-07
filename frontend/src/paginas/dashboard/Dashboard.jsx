import { useEffect, useState } from 'react';
import CardKPI from '../../componentes/cards/CardKPI';
import Grafico from '../../componentes/graficos/Grafico';
import { useTransacoes } from '../../hooks/useTransacoes';
import { useFinanceiro } from '../../hooks/useFinanceiro';
import { useAnalytics } from '../../hooks/useAnalytics';
import { useNotificacaoContext } from '../../contextos/NotificacaoContext';
import styles from './styles.css';

export default function Dashboard() {
  const { transacoes, calcularEstatisticas } = useTransacoes();
  const { metricas, calcularFluxoPorPeriodo, carregarFinanceiro } = useFinanceiro();
  const analytics = useAnalytics();
  const { notificacoes } = useNotificacaoContext();

  const [stats, setStats] = useState(null);
  const [fluxoAtual, setFluxoAtual] = useState(null);
  const [graficoDespesas, setGraficoDespesas] = useState([]);

  useEffect(() => {
    const novasStats = calcularEstatisticas();
    setStats(novasStats);

    // Calcular fluxo de caixa do mês atual
    const agora = new Date();
    const primeiroDia = new Date(agora.getFullYear(), agora.getMonth(), 1);
    const ultimoDia = new Date(agora.getFullYear(), agora.getMonth() + 1, 0);

    const fluxo = calcularFluxoPorPeriodo(primeiroDia, ultimoDia);
    setFluxoAtual(fluxo);

    // Preparar dados para gráfico de despesas
    if (metricas?.despesasPorCategoria) {
      const dadosGrafico = Object.entries(metricas.despesasPorCategoria).map(([categoria, valor]) => ({
        name: categoria,
        value: valor
      }));
      setGraficoDespesas(dadosGrafico);
    }

    carregarFinanceiro();
  }, [transacoes, metricas, calcularEstatisticas, calcularFluxoPorPeriodo, carregarFinanceiro]);

  if (!stats) {
    return (
      <div className="dashboard-container">
        <h1>Carregando Dashboard...</h1>
      </div>
    );
  }

  const formatarMoeda = (valor) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  };

  const formatarPercentual = (valor) => `${parseFloat(valor).toFixed(2)}%`;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>📊 Dashboard Financeiro</h1>
        <p>Bem-vindo! Aqui está seu resumo financeiro</p>
      </header>

      {/* CARDS KPI PRINCIPAIS */}
      <section className="kpis-section">
        <h2>KPIs Principais</h2>
        <div className="kpis-grid">
          <CardKPI
            titulo="Faturamento Bruto"
            valor={formatarMoeda(metricas?.totalReceitas || 0)}
            subtitulo={`${stats.totalVendas} transações`}
            icone="💰"
            cor="sucesso"
          />

          <CardKPI
            titulo="Lucro Líquido"
            valor={formatarMoeda(metricas?.lucroLiquido || 0)}
            subtitulo={`Margem: ${metricas?.marginemLucro || 0}%`}
            icone="📈"
            cor="principal"
          />

          <CardKPI
            titulo="Total de Despesas"
            valor={formatarMoeda(metricas?.totalDespesas || 0)}
            subtitulo={`${metricas?.numDespesas || 0} despesas`}
            icone="💸"
            cor="erro"
          />

          <CardKPI
            titulo="Ticket Médio"
            valor={formatarMoeda(stats.ticketMedio || 0)}
            subtitulo="Valor médio por venda"
            icone="🎫"
            cor="info"
          />

          <CardKPI
            titulo="Vendido Hoje"
            valor={formatarMoeda(stats.vendidoHoje || 0)}
            subtitulo="Movimentação do dia"
            icone="📅"
            cor="sucesso"
          />

          <CardKPI
            titulo="Pendências"
            valor={stats.pendentes}
            subtitulo={`Total pendente: ${formatarMoeda(metricas?.totalPendentes || 0)}`}
            icone="⏳"
            cor={stats.pendentes > 5 ? 'aviso' : 'info'}
          />
        </div>
      </section>

      {/* FLUXO DE CAIXA MENSAL */}
      {fluxoAtual && (
        <section className="fluxo-section">
          <h2>Fluxo de Caixa - Mês Atual</h2>
          <div className="fluxo-grid">
            <CardKPI
              titulo="Receitas"
              valor={formatarMoeda(fluxoAtual.totalReceitas)}
              cor="sucesso"
              icone="📥"
            />
            <CardKPI
              titulo="Despesas"
              valor={formatarMoeda(fluxoAtual.totalDespesas)}
              cor="erro"
              icone="📤"
            />
            <CardKPI
              titulo="Saldo"
              valor={formatarMoeda(fluxoAtual.saldo)}
              cor={fluxoAtual.saldo >= 0 ? 'sucesso' : 'erro'}
              icone="💵"
            />
          </div>
        </section>
      )}

      {/* GRÁFICOS */}
      <section className="graficos-section">
        <h2>Análises</h2>
        <div className="graficos-grid">
          {graficoDespesas.length > 0 && (
            <div className="grafico-container">
              <Grafico
                tipo="pizza"
                dados={graficoDespesas}
                titulo="Despesas por Categoria"
                altura={300}
              />
            </div>
          )}

          {analytics.tendenciaMensal?.length > 0 && (
            <div className="grafico-container-full">
              <Grafico
                tipo="linha"
                dados={analytics.tendenciaMensal}
                titulo="Tendência Financeira (últimos 6 meses)"
                altura={350}
              />
            </div>
          )}
        </div>
      </section>

      {/* ALERTAS E INSIGHTS */}
      <section className="insights-section">
        <h2>💡 Insights e Alertas</h2>
        <div className="insights-grid">
          {analytics.produtoMaisVendido && (
            <div className="insight-card">
              <h4>🏆 Produto Mais Vendido</h4>
              <p className="insight-valor">{analytics.produtoMaisVendido.nome}</p>
              <p className="insight-detalhe">
                {analytics.produtoMaisVendido.quantidade} vendas
              </p>
            </div>
          )}

          {analytics.clienteMaisLucrativo && (
            <div className="insight-card">
              <h4>⭐ Cliente Mais Lucrativo</h4>
              <p className="insight-valor">{analytics.clienteMaisLucrativo.nome}</p>
              <p className="insight-detalhe">
                {formatarMoeda(analytics.clienteMaisLucrativo.totalGastos)}
              </p>
            </div>
          )}

          {analytics.frequenciaLucroPrejuizo && (
            <div className="insight-card">
              <h4>📊 Taxa de Lucro</h4>
              <p className="insight-valor">{analytics.frequenciaLucroPrejuizo.percentualLucros}%</p>
              <p className="insight-detalhe">
                Transações com lucro
              </p>
            </div>
          )}

          {analytics.riscoInadimplencia && (
            <div className="insight-card warning">
              <h4>⚠️ Risco de Inadimplência</h4>
              <p className="insight-valor">{analytics.riscoInadimplencia.percentualAtraso}%</p>
              <p className="insight-detalhe">
                {analytics.riscoInadimplencia.emAtraso} em atraso
              </p>
            </div>
          )}
        </div>
      </section>

      {/* NOTIFICAÇÕES */}
      {notificacoes.length > 0 && (
        <section className="notificacoes-section">
          <h2>Notificações</h2>
          <div className="notificacoes-list">
            {notificacoes.map(notif => (
              <div key={notif.id} className={`notificacao notificacao-${notif.tipo}`}>
                <p>{notif.mensagem}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
