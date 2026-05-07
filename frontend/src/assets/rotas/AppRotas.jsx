import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from '../paginas/dashboard/Dashboard';
import { useAutenticacaoContext } from '../contextos/AutenticacaoContext';

// Componente de rota privada
export function RotaPrivada({ children }) {
  const { estaAutenticado, carregando } = useAutenticacaoContext();

  if (carregando) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        fontSize: '18px',
        color: '#666'
      }}>
        Carregando...
      </div>
    );
  }

  if (!estaAutenticado) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function AppRotas() {
  return (
    <Router>
      <Routes>
        {/* Dashboard Principal */}
        <Route
          path="/dashboard"
          element={
            <RotaPrivada>
              <Dashboard />
            </RotaPrivada>
          }
        />

        {/* Futuros módulos - vamos adicionar conforme implementamos */}
        {/* 
        <Route path="/clientes" element={<RotaPrivada><ListaClientes /></RotaPrivada>} />
        <Route path="/transacoes" element={<RotaPrivada><ListaTransacoes /></RotaPrivada>} />
        <Route path="/financeiro" element={<RotaPrivada><DashboardFinanceiro /></RotaPrivada>} />
        */}

        {/* Redirecionar raiz para dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* 404 */}
        <Route path="*" element={
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            textAlign: 'center'
          }}>
            <div>
              <h1>404</h1>
              <p>Página não encontrada</p>
            </div>
          </div>
        } />
      </Routes>
    </Router>
  );
}
