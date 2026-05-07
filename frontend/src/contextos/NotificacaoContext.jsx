import { createContext, useContext, useCallback, useState } from 'react';

const NotificacaoContext = createContext();

export function NotificacaoProvider({ children }) {
  const [notificacoes, setNotificacoes] = useState([]);

  const adicionarNotificacao = useCallback((mensagem, tipo = 'info', duracao = 3000) => {
    const id = Date.now();
    const novaNotificacao = {
      id,
      mensagem,
      tipo, // 'sucesso', 'erro', 'aviso', 'info'
      duracao
    };

    setNotificacoes(prev => [...prev, novaNotificacao]);

    if (duracao > 0) {
      setTimeout(() => {
        removerNotificacao(id);
      }, duracao);
    }

    return id;
  }, []);

  const removerNotificacao = useCallback((id) => {
    setNotificacoes(prev => prev.filter(notif => notif.id !== id));
  }, []);

  const sucesso = useCallback((mensagem, duracao = 3000) => {
    return adicionarNotificacao(mensagem, 'sucesso', duracao);
  }, [adicionarNotificacao]);

  const erro = useCallback((mensagem, duracao = 4000) => {
    return adicionarNotificacao(mensagem, 'erro', duracao);
  }, [adicionarNotificacao]);

  const aviso = useCallback((mensagem, duracao = 3500) => {
    return adicionarNotificacao(mensagem, 'aviso', duracao);
  }, [adicionarNotificacao]);

  const info = useCallback((mensagem, duracao = 3000) => {
    return adicionarNotificacao(mensagem, 'info', duracao);
  }, [adicionarNotificacao]);

  const valor = {
    notificacoes,
    adicionarNotificacao,
    removerNotificacao,
    sucesso,
    erro,
    aviso,
    info
  };

  return (
    <NotificacaoContext.Provider value={valor}>
      {children}
    </NotificacaoContext.Provider>
  );
}

export function useNotificacaoContext() {
  const contexto = useContext(NotificacaoContext);
  if (!contexto) {
    throw new Error('useNotificacaoContext deve ser usado dentro de NotificacaoProvider');
  }
  return contexto;
}
