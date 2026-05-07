import { createContext, useContext, useEffect, useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  createUserWithEmailAndPassword 
} from 'firebase/auth';
import { auth } from '../firebase/config';

const AutenticacaoContext = createContext();

export function AutenticacaoProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    const desinscrever = onAuthStateChanged(auth, (usuarioAtual) => {
      setUsuario(usuarioAtual);
      setCarregando(false);
    });

    return desinscrever;
  }, []);

  const login = async (email, senha) => {
    try {
      setErro(null);
      const resultado = await signInWithEmailAndPassword(auth, email, senha);
      setUsuario(resultado.user);
      return resultado.user;
    } catch (erro) {
      setErro(erro.message);
      console.error('Erro ao fazer login:', erro);
      throw erro;
    }
  };

  const registrar = async (email, senha) => {
    try {
      setErro(null);
      const resultado = await createUserWithEmailAndPassword(auth, email, senha);
      setUsuario(resultado.user);
      return resultado.user;
    } catch (erro) {
      setErro(erro.message);
      console.error('Erro ao registrar:', erro);
      throw erro;
    }
  };

  const logout = async () => {
    try {
      setErro(null);
      await signOut(auth);
      setUsuario(null);
    } catch (erro) {
      setErro(erro.message);
      console.error('Erro ao fazer logout:', erro);
      throw erro;
    }
  };

  const valor = {
    usuario,
    carregando,
    erro,
    login,
    registrar,
    logout,
    estaAutenticado: !!usuario
  };

  return (
    <AutenticacaoContext.Provider value={valor}>
      {children}
    </AutenticacaoContext.Provider>
  );
}

export function useAutenticacaoContext() {
  const contexto = useContext(AutenticacaoContext);
  if (!contexto) {
    throw new Error('useAutenticacaoContext deve ser usado dentro de AutenticacaoProvider');
  }
  return contexto;
}
