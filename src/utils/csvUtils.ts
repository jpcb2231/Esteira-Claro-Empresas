import Papa from 'papaparse';
import { Pedido } from '../types/pedido';

export const processarCSV = (file: File): Promise<Pedido[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const pedidos: Pedido[] = results.data.map((row: any) => ({
            DATA: row.DATA || '',
            CIDADE: row.CIDADE || '',
            CONSULTOR: row.CONSULTOR || '',
            COTACAO: row.COTACAO || '',
            "RAZÃO SOCIAL": row["RAZÃO SOCIAL"] || row.RAZAO_SOCIAL || '',
            CNPJ: row.CNPJ || '',
            "REP LEGAL": row["REP LEGAL"] || row.REP_LEGAL || '',
            CONTATO: row.CONTATO || '',
            "TIPO DO PEDIDO": row["TIPO DO PEDIDO"] || row.TIPO_DO_PEDIDO || '',
            QUANTIDADE: parseInt(row.QUANTIDADE) || 0,
            RECEITA: row.RECEITA || 'R$ 0,00',
            "STATUS DO PEDIDO": row["STATUS DO PEDIDO"] || row.STATUS_DO_PEDIDO || '',
            "DATA APROVACAO": row["DATA APROVACAO"] || row.DATA_APROVACAO || '',
            "DATA DA ATIVACAO": row["DATA DA ATIVACAO"] || row.DATA_DA_ATIVACAO || ''
          }));
          resolve(pedidos);
        } catch (error) {
          reject(new Error('Erro ao processar dados do CSV'));
        }
      },
      error: (error) => {
        reject(new Error('Erro ao ler arquivo CSV'));
      }
    });
  });
};

export const formatarMoeda = (valor: string | number): string => {
  if (typeof valor === 'string') {
    return valor;
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valor);
};

export const converterReceitaParaNumero = (receita: string): number => {
  const valorLimpo = receita.replace(/[R$\s.]/g, '').replace(',', '.');
  return parseFloat(valorLimpo) || 0;
};