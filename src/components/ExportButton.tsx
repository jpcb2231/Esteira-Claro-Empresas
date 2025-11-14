import React from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { useDashboardStore } from '../stores/dashboardStore';
import { exportarParaCSV, baixarCSV } from '../services/googleSheetsService';
import { toast } from 'sonner';

export const ExportButton: React.FC = () => {
  const { pedidos } = useDashboardStore();
  const [isExporting, setIsExporting] = React.useState(false);

  const handleExport = () => {
    if (pedidos.length === 0) {
      toast.error('Nenhum dado para exportar');
      return;
    }

    setIsExporting(true);
    
    try {
      const csvContent = exportarParaCSV(pedidos);
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `pedidos_claro_empresas_${timestamp}.csv`;
      
      baixarCSV(csvContent, filename);
      toast.success(`Arquivo ${filename} exportado com sucesso!`);
    } catch (error) {
      toast.error('Erro ao exportar dados');
      console.error('Erro ao exportar:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={isExporting || pedidos.length === 0}
      className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg transition-colors duration-200"
    >
      {isExporting ? (
        <FileSpreadsheet className="w-4 h-4 animate-pulse" />
      ) : (
        <Download className="w-4 h-4" />
      )}
      {isExporting ? 'Exportando...' : 'Exportar CSV'}
    </button>
  );
};