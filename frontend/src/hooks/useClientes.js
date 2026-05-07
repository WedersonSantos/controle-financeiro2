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

export function useClientes() {
  const [clientes, setClientes] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);
  const { empresaId } = useEmpresaContext();
  const { sucesso, erro: erroNotif } = useNotificacaoContext();

  // Carregar clientes da empresa
  const carregarClientes = useCallback(async () => {
    if (!empresaId) return;
    
    try {
      setCarregando(true);
      setErro(null);
      const q = query(
        collection(db, 'clientes'),
        where('empresaId', '==', empresaId),
        orderBy('nome')
      );
      const snapshot = await getDocs(q);
      const dados = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setClientes(dados);
    } catch (erro) {
      setErro(erro.message);
      erroNotif(`Erro ao carregar clientes: ${erro.message}`);
      console.error('Erro ao carregar clientes:', erro);
    } finally {
      setCarregando(false);
    }
  }, [empresaId, erroNotif]);

  // Carregar clientes ao montar componente
  useEffect(() => {
    carregarClientes();
  }, [carregarClientes]);

  // Criar novo cliente
  const criarCliente = useCallback(async (dadosCliente) => {
    if (!empresaId) {
      setErro('Empresa não identificada');
      return null;
    }

    try {
      setErro(null);
      const novoCliente = {
        ...dadosCliente,
        empresaId,
        totalGastos: 0,
        ticketMedio: 0,
        status: 'ativo',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const docRef = await addDoc(collection(db, 'clientes'), novoCliente);
      const clienteCriado = { id: docRef.id, ...novoCliente };
      
      setClientes(prev => [...prev, clienteCriado]);
      sucesso('Cliente criado com sucesso!');
      
      return clienteCriado;
    } catch (erro) {
      setErro(erro.message);
      erroNotif(`Erro ao criar cliente: ${erro.message}`);
      console.error('Erro ao criar cliente:', erro);
      return null;
    }
  }, [empresaId, sucesso, erroNotif]);

  // Atualizar cliente
  const atualizarCliente = useCallback(async (clienteId, dadosAtualizados) => {
    try {
      setErro(null);
      const clienteRef = doc(db, 'clientes', clienteId);
      const dadosComTimestamp = {
        ...dadosAtualizados,
        updatedAt: new Date()
      };

      await updateDoc(clienteRef, dadosComTimestamp);
      
      setClientes(prev =>
        prev.map(cliente =>
          cliente.id === clienteId
            ? { ...cliente, ...dadosComTimestamp }
            : cliente
        )
      );
      
      sucesso('Cliente atualizado com sucesso!');
      return true;
    } catch (erro) {
      setErro(erro.message);
      erroNotif(`Erro ao atualizar cliente: ${erro.message}`);
      console.error('Erro ao atualizar cliente:', erro);
      return false;
    }
  }, [sucesso, erroNotif]);

  // Deletar cliente
  const deletarCliente = useCallback(async (clienteId) => {
    try {
      setErro(null);
      await deleteDoc(doc(db, 'clientes', clienteId));
      
      setClientes(prev => prev.filter(cliente => cliente.id !== clienteId));
      sucesso('Cliente deletado com sucesso!');
      
      return true;
    } catch (erro) {
      setErro(erro.message);
      erroNotif(`Erro ao deletar cliente: ${erro.message}`);
      console.error('Erro ao deletar cliente:', erro);
      return false;
    }
  }, [sucesso, erroNotif]);

  // Calcular estatísticas dos clientes
  const calcularEstatisticas = useCallback(() => {
    if (clientes.length === 0) {
      return {
        total: 0,
        totalGastos: 0,
        ticketMedio: 0,
        clienteMaisLucrativo: null
      };
    }

    const totalGastos = clientes.reduce((acc, c) => acc + (c.totalGastos || 0), 0);
    const ticketMedio = totalGastos / clientes.length;
    const clienteMaisLucrativo = clientes.reduce((prev, atual) =>
      (atual.totalGastos || 0) > (prev.totalGastos || 0) ? atual : prev
    );

    return {
      total: clientes.length,
      totalGastos,
      ticketMedio,
      clienteMaisLucrativo
    };
  }, [clientes]);

  return {
    clientes,
    carregando,
    erro,
    carregarClientes,
    criarCliente,
    atualizarCliente,
    deletarCliente,
    calcularEstatisticas
  };
}
