import React, { useRef } from 'react';
import { Upload, FileText } from 'lucide-react';
import { processarCSV } from '../utils/csvUtils';
import { useDashboardStore } from '../stores/dashboardStore';
import { toast } from 'sonner';

interface CSVUploaderProps {
  onUploadComplete?: () => void;
}

export const CSVUploader: React.FC<CSVUploaderProps> = ({ onUploadComplete }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const setPedidos = useDashboardStore((state) => state.setPedidos);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      toast.error('Por favor, selecione um arquivo CSV válido');
      return;
    }

    try {
      const pedidos = await processarCSV(file);
      setPedidos(pedidos);
      toast.success(`Sucesso! ${pedidos.length} pedidos importados`);
      onUploadComplete?.();
    } catch (error) {
      toast.error('Erro ao processar arquivo CSV');
      console.error('Erro ao processar CSV:', error);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      toast.error('Por favor, solte um arquivo CSV válido');
      return;
    }

    try {
      const pedidos = await processarCSV(file);
      setPedidos(pedidos);
      toast.success(`Sucesso! ${pedidos.length} pedidos importados`);
      onUploadComplete?.();
    } catch (error) {
      toast.error('Erro ao processar arquivo CSV');
      console.error('Erro ao processar CSV:', error);
    }
  };

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        onChange={handleFileUpload}
        className="hidden"
      />
      
      <div
        className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 dark:hover:border-blue-400 transition-colors duration-300"
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center space-y-4">
          <Upload className="w-12 h-12 text-gray-400 dark:text-gray-500" />
          <div>
            <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
              Clique para upload ou arraste o arquivo CSV
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Suporte para arquivos .csv com dados de pedidos
            </p>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-lg">
            <p className="text-sm text-blue-600 dark:text-blue-400 flex items-center">
              <FileText className="w-4 h-4 mr-2" />
              Formato esperado: Planilha de pedidos Claro Empresas
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};