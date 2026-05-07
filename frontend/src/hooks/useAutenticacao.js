import { useState, useCallback } from 'react';
import { useAutenticacaoContext } from '../contextos/AutenticacaoContext';
import { useNotificacaoContext } from '../contextos/NotificacaoContext';

export function useAutenticacao() {
  const { usuario, carregando, erro, login, registrar, logout, estaAutenticado } = useAutenticacaoContext();
  const { erro: erroNotif } = useNotificacaoContext();

  const fazerLogin = useCallback(async (email, senha) => {
    try {
      await login(email, senha);
      return true;
    } catch (erro) {
      console.error('Erro no login:', erro);
      return false;
    }
  }, [login]);

  const fazerRegistro = useCallback(async (email, senha) => {
    try {
      await registrar(email, senha);
      return true;
    } catch (erro) {
      console.error('Erro no registro:', erro);
      return false;
    }
  }, [registrar]);

  const fazerLogout = useCallback(async () => {
    try {
      await logout();
      return true;
    } catch (erro) {
      console.error('Erro no logout:', erro);
      return false;
    }
  }, [logout]);

  return {
    usuario,
    carregando,
    erro,
    estaAutenticado,
    fazerLogin,
    fazerRegistro,
    fazerLogout
  };
}
