import { AutenticacaoProvider } from './contextos/AutenticacaoContext';
import { EmpresaProvider } from './contextos/EmpresaContext';
import { NotificacaoProvider } from './contextos/NotificacaoContext';
import { TemaProvider } from './contextos/TemaContext';
import AppRotas from './assets/rotas/AppRotas';
import NotificacaoContainer from './assets/componentes/notificacoes/NotificacaoContainer';
import './App.css';

export default function App() {
  return (
    <AutenticacaoProvider>
      <TemaProvider>
        <NotificacaoProvider>
          <EmpresaProvider>
            <div className="app">
              <AppRotas />
              <NotificacaoContainer />
            </div>
          </EmpresaProvider>
        </NotificacaoProvider>
      </TemaProvider>
    </AutenticacaoProvider>
  );
}