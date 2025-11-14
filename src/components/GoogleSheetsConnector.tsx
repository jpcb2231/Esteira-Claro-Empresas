import React, { useState, useEffect } from 'react';
import { RefreshCw, Download, Globe, AlertCircle } from 'lucide-react';
import { buscarDadosGoogleSheets } from '../services/googleSheetsService';
import { useDashboardStore } from '../stores/dashboardStore';
import { toast } from 'sonner';

export const GoogleSheetsConnector: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [isAutoRefresh, setIsAutoRefresh] = useState(true);
  const setPedidos = useDashboardStore((state) => state.setPedidos);

  const carregarDados = async () => {
    setIsLoading(true);
    try {
      const pedidos = await buscarDadosGoogleSheets();
      setPedidos(pedidos);
      setLastUpdate(new Date());
      toast.success(`Dados atualizados com sucesso! ${pedidos.length} pedidos carregados`);
    } catch (error) {
      toast.error('Erro ao carregar dados do Google Sheets');
      console.error('Erro:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Atualização automática a cada 30 minutos
  useEffect(() => {
    if (!isAutoRefresh) return;

    // Carregar dados inicialmente
    carregarDados();

    // Configurar intervalo de 30 minutos
    const interval = setInterval(() => {
      carregarDados();
    }, 30 * 60 * 1000); // 30 minutos

    return () => clearInterval(interval);
  }, [isAutoRefresh]);

  const formatarTempoUltimaAtualizacao = (date: Date) => {
    const agora = new Date();
    const diffMinutos = Math.floor((agora.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffMinutos < 1) return 'agora mesmo';
    if (diffMinutos < 60) return `há ${diffMinutos} minuto${diffMinutos > 1 ? 's' : ''}`;
    
    const diffHoras = Math.floor(diffMinutos / 60);
    return `há ${diffHoras} hora${diffHoras > 1 ? 's' : ''}`;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
            <Globe className="w-5 h-5 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Conexão Google Sheets
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Dados sincronizados automaticamente
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Toggle auto-refresh */}
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isAutoRefresh}
              onChange={(e) => setIsAutoRefresh(e.target.checked)}
              className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">
              Atualização automática
            </span>
          </label>
          
          {/* Botão atualizar manualmente */}
          <button
            onClick={carregarDados}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors duration-200"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? 'Atualizando...' : 'Atualizar'}
          </button>
        </div>
      </div>

      {/* Status da conexão */}
      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
        <div className="flex items-center space-x-3">
          <div className={`w-3 h-3 rounded-full ${isLoading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`} />
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {isLoading ? 'Sincronizando dados...' : 'Conectado ao Google Sheets'}
          </span>
        </div>
        
        {lastUpdate && (
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Última atualização: {formatarTempoUltimaAtualizacao(lastUpdate)}
          </div>
        )}
      </div>

      {/* Informações sobre a atualização automática */}
      <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <div className="flex items-start space-x-2">
          <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
          <div className="text-sm text-blue-700 dark:text-blue-300">
            <p className="font-medium mb-1">Atualização automática</p>
            <p>Os dados são atualizados automaticamente a cada 30 minutos quando a opção está ativada.</p>
          </div>
        </div>
      </div>
    </div>
  );
};