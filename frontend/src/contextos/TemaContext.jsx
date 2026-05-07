import { createContext, useContext, useState, useEffect } from 'react';

const TemaContext = createContext();

export function TemaProvider({ children }) {
  const [tema, setTema] = useState(() => {
    // Tentar carregar tema do localStorage
    const temaSalvo = localStorage.getItem('tema');
    if (temaSalvo) {
      return temaSalvo;
    }
    // Verificar preferência do sistema
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  const [cores, setCores] = useState({
    light: {
      bg: '#ffffff',
      bgSecondario: '#f5f5f5',
      texto: '#333333',
      textoSecundario: '#666666',
      borda: '#e0e0e0',
      acento: '#A5576C',
      acentoClaro: '#F3D9D4',
      sucesso: '#10b981',
      erro: '#ef4444',
      aviso: '#f59e0b',
      info: '#3b82f6'
    },
    dark: {
      bg: '#1a1a1a',
      bgSecundario: '#2d2d2d',
      texto: '#ffffff',
      textoSecundario: '#d1d5db',
      borda: '#404040',
      acento: '#c084fc',
      acentoClaro: '#7c3aed',
      sucesso: '#34d399',
      erro: '#f87171',
      aviso: '#fbbf24',
      info: '#60a5fa'
    }
  });

  useEffect(() => {
    // Salvar tema no localStorage
    localStorage.setItem('tema', tema);
    
    // Aplicar tema no document
    document.documentElement.setAttribute('data-tema', tema);
    
    // Definir variáveis CSS
    const coresAtuais = cores[tema];
    Object.entries(coresAtuais).forEach(([chave, valor]) => {
      document.documentElement.style.setProperty(`--cor-${chave}`, valor);
    });
  }, [tema, cores]);

  const alternarTema = () => {
    setTema(temaAtual => temaAtual === 'light' ? 'dark' : 'light');
  };

  const definirTema = (novoTema) => {
    if (['light', 'dark'].includes(novoTema)) {
      setTema(novoTema);
    }
  };

  const atualizarCores = (novoCores) => {
    setCores(prevCores => ({
      ...prevCores,
      ...novoCores
    }));
  };

  const valor = {
    tema,
    cores: cores[tema],
    alternarTema,
    definirTema,
    atualizarCores,
    ehEscuro: tema === 'dark',
    ehClaro: tema === 'light'
  };

  return (
    <TemaContext.Provider value={valor}>
      {children}
    </TemaContext.Provider>
  );
}

export function useTemaContext() {
  const contexto = useContext(TemaContext);
  if (!contexto) {
    throw new Error('useTemaContext deve ser usado dentro de TemaProvider');
  }
  return contexto;
}
