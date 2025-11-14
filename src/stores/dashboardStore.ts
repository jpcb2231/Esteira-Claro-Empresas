import { create } from 'zustand';
import { Pedido, AnotacaoPedido, FiltrosDashboard } from '../types/pedido';

interface DashboardState {
  pedidos: Pedido[];
  anotacoes: AnotacaoPedido[];
  filtros: FiltrosDashboard;
  isDarkMode: boolean;
  setPedidos: (pedidos: Pedido[]) => void;
  setAnotacao: (cnpj: string, cotacao: string, anotacao: string) => void;
  setFiltros: (filtros: Partial<FiltrosDashboard>) => void;
  toggleDarkMode: () => void;
  limparFiltros: () => void;
}

const filtrosIniciais: FiltrosDashboard = {
  cidade: '',
  consultor: '',
  tipoPedido: '',
  statusPedido: '',
  dataInicio: '',
  dataFim: ''
};

export const useDashboardStore = create<DashboardState>((set) => ({
  pedidos: [],
  anotacoes: [],
  filtros: filtrosIniciais,
  isDarkMode: false,
  
  setPedidos: (pedidos) => set({ pedidos }),
  
  setAnotacao: (cnpj, cotacao, anotacao) => set((state) => ({
    anotacoes: [
      ...state.anotacoes.filter(a => !(a.cnpj === cnpj && a.cotacao === cotacao)),
      { cnpj, cotacao, anotacao, dataAnotacao: new Date().toISOString() }
    ]
  })),
  
  setFiltros: (novosFiltros) => set((state) => ({
    filtros: { ...state.filtros, ...novosFiltros }
  })),
  
  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
  
  limparFiltros: () => set({ filtros: filtrosIniciais })
}));