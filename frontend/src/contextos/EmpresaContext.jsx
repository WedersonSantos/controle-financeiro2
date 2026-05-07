import { createContext, useContext, useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAutenticacaoContext } from './AutenticacaoContext';

const EmpresaContext = createContext();

export function EmpresaProvider({ children }) {
  const [empresa, setEmpresa] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const { usuario } = useAutenticacaoContext();

  useEffect(() => {
    if (!usuario) {
      setEmpresa(null);
      setCarregando(false);
      return;
    }

    const carregarEmpresa = async () => {
      try {
        setErro(null);
        setCarregando(true);
        
        // Supondo que o usuário tenha um campo 'empresaId'
        // ou a empresa está vinculada por email/UID
        const empresaRef = doc(db, 'empresas', usuario.uid);
        const empresaSnap = await getDoc(empresaRef);

        if (empresaSnap.exists()) {
          setEmpresa({
            id: empresaSnap.id,
            ...empresaSnap.data()
          });
        } else {
          // Criar empresa padrão se não existir
          setEmpresa({
            id: usuario.uid,
            nome: 'Minha Empresa',
            email: usuario.email,
            telefone: '',
            endereco: '',
            cnpj: '',
            logo: '',
            tema: 'light',
            moeda: 'BRL',
            createdAt: new Date()
          });
        }
      } catch (erro) {
        setErro(erro.message);
        console.error('Erro ao carregar empresa:', erro);
      } finally {
        setCarregando(false);
      }
    };

    carregarEmpresa();
  }, [usuario]);

  const atualizarEmpresa = async (dadosAtualizados) => {
    try {
      setErro(null);
      setEmpresa(prev => ({
        ...prev,
        ...dadosAtualizados
      }));
      // TODO: Salvar no Firestore
      return true;
    } catch (erro) {
      setErro(erro.message);
      console.error('Erro ao atualizar empresa:', erro);
      throw erro;
    }
  };

  const valor = {
    empresa,
    carregando,
    erro,
    atualizarEmpresa,
    empresaId: empresa?.id
  };

  return (
    <EmpresaContext.Provider value={valor}>
      {children}
    </EmpresaContext.Provider>
  );
}

export function useEmpresaContext() {
  const contexto = useContext(EmpresaContext);
  if (!contexto) {
    throw new Error('useEmpresaContext deve ser usado dentro de EmpresaProvider');
  }
  return contexto;
}
