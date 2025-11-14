export interface Pedido {
  DATA: string;
  CIDADE: string;
  CONSULTOR: string;
  COTACAO: string;
  "RAZÃO SOCIAL": string;
  CNPJ: string;
  "REP LEGAL": string;
  CONTATO: string;
  "TIPO DO PEDIDO": string;
  QUANTIDADE: number;
  RECEITA: string;
  "STATUS DO PEDIDO": string;
  "DATA APROVACAO": string;
  "DATA DA ATIVACAO": string;
}

export interface AnotacaoPedido {
  cnpj: string;
  cotacao: string;
  anotacao: string;
  dataAnotacao: string;
}

export interface FiltrosDashboard {
  cidade: string;
  consultor: string;
  tipoPedido: string;
  statusPedido: string;
  dataInicio: string;
  dataFim: string;
}

export interface KPIs {
  totalPedidos: number;
  totalLinhas: number;
  receitaTotal: number;
  mediaLinhasPorPedido: number;
  taxaConclusao: number;
  topConsultores: Array<{ nome: string; linhas: number; receita: number }>;
}