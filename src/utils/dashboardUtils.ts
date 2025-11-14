import { Pedido, KPIs } from '../types/pedido';
import { converterReceitaParaNumero } from './csvUtils';

export const calcularKPIs = (pedidos: Pedido[]): KPIs => {
  const totalPedidos = pedidos.length;
  const totalLinhas = pedidos.reduce((sum, pedido) => sum + pedido.QUANTIDADE, 0);
  const receitaTotal = pedidos.reduce((sum, pedido) => sum + converterReceitaParaNumero(pedido.RECEITA), 0);
  const mediaLinhasPorPedido = totalPedidos > 0 ? totalLinhas / totalPedidos : 0;
  
  // Calcular taxa de conclusão (pedidos concluídos / total)
  const pedidosConcluidos = pedidos.filter(p => 
    p["STATUS DO PEDIDO"].toLowerCase().includes('concluido')
  ).length;
  const taxaConclusao = totalPedidos > 0 ? (pedidosConcluidos / totalPedidos) * 100 : 0;

  // Top 5 consultores por linhas vendidas
  const consultoresMap = pedidos.reduce((acc, pedido) => {
    const consultor = pedido.CONSULTOR;
    if (!acc[consultor]) {
      acc[consultor] = { nome: consultor, linhas: 0, receita: 0 };
    }
    acc[consultor].linhas += pedido.QUANTIDADE;
    acc[consultor].receita += converterReceitaParaNumero(pedido.RECEITA);
    return acc;
  }, {} as Record<string, { nome: string; linhas: number; receita: number }>);

  const topConsultores = Object.values(consultoresMap)
    .sort((a, b) => b.linhas - a.linhas)
    .slice(0, 5);

  return {
    totalPedidos,
    totalLinhas,
    receitaTotal,
    mediaLinhasPorPedido,
    taxaConclusao,
    topConsultores
  };
};

export const aplicarFiltros = (pedidos: Pedido[], filtros: any): Pedido[] => {
  return pedidos.filter(pedido => {
    if (filtros.cidade && pedido.CIDADE !== filtros.cidade) return false;
    if (filtros.consultor && pedido.CONSULTOR !== filtros.consultor) return false;
    if (filtros.tipoPedido && pedido["TIPO DO PEDIDO"] !== filtros.tipoPedido) return false;
    if (filtros.statusPedido && pedido["STATUS DO PEDIDO"] !== filtros.statusPedido) return false;
    
    if (filtros.dataInicio) {
      const dataPedido = new Date(pedido.DATA.split('/').reverse().join('-'));
      const dataInicio = new Date(filtros.dataInicio);
      if (dataPedido < dataInicio) return false;
    }
    
    if (filtros.dataFim) {
      const dataPedido = new Date(pedido.DATA.split('/').reverse().join('-'));
      const dataFim = new Date(filtros.dataFim);
      if (dataPedido > dataFim) return false;
    }
    
    return true;
  });
};