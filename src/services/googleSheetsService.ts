import Papa from 'papaparse';
import { Pedido } from '../types/pedido';

const GOOGLE_SHEETS_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTw5C6n81N6XzFw1ZRl_1T-Y85VMcUwsfYQbdkmaQapG_69SWRWjYS7yqtQ9lbR5NYYbnw9vvs0nWDH/pub?output=csv';

export const buscarDadosGoogleSheets = async (): Promise<Pedido[]> => {
  try {
    const response = await fetch(GOOGLE_SHEETS_URL);
    const csvText = await response.text();
    
    return new Promise((resolve, reject) => {
      Papa.parse(csvText, {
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
            reject(new Error('Erro ao processar dados do Google Sheets'));
          }
        },
        error: (error) => {
          reject(new Error('Erro ao parsear CSV do Google Sheets'));
        }
      });
    });
  } catch (error) {
    throw new Error('Erro ao buscar dados do Google Sheets');
  }
};

export const exportarParaCSV = (pedidos: Pedido[]): string => {
  const csv = Papa.unparse(pedidos.map(pedido => ({
    DATA: pedido.DATA,
    CIDADE: pedido.CIDADE,
    CONSULTOR: pedido.CONSULTOR,
    COTACAO: pedido.COTACAO,
    'RAZÃO SOCIAL': pedido["RAZÃO SOCIAL"],
    CNPJ: pedido.CNPJ,
    'REP LEGAL': pedido["REP LEGAL"],
    CONTATO: pedido.CONTATO,
    'TIPO DO PEDIDO': pedido["TIPO DO PEDIDO"],
    QUANTIDADE: pedido.QUANTIDADE,
    RECEITA: pedido.RECEITA,
    'STATUS DO PEDIDO': pedido["STATUS DO PEDIDO"],
    'DATA APROVACAO': pedido["DATA APROVACAO"],
    'DATA DA ATIVACAO': pedido["DATA DA ATIVACAO"]
  })));
  
  return csv;
};

export const baixarCSV = (csvContent: string, filename: string = 'pedidos_claro_empresas.csv') => {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};