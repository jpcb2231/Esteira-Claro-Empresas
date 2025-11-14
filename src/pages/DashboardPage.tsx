import React, { useState, useEffect } from 'react';
import { Toaster } from 'sonner';
import { GoogleSheetsConnector } from '../components/GoogleSheetsConnector';
import { ExportButton } from '../components/ExportButton';
import { KPIsDashboard } from '../components/KPIsDashboard';
import { GraficosDashboard } from '../components/GraficosDashboard';
import { FiltrosDashboard } from '../components/FiltrosDashboard';
import { TabelaPedidos } from '../components/TabelaPedidos';
import { ThemeToggle } from '../components/ThemeToggle';
import { useDashboardStore } from '../stores/dashboardStore';
import { calcularKPIs, aplicarFiltros } from '../utils/dashboardUtils';
import { motion } from 'framer-motion';

export const DashboardPage: React.FC = () => {
  const { pedidos, filtros, isDarkMode } = useDashboardStore();
  const [hasData, setHasData] = useState(false);

  // Aplicar filtros nos pedidos
  const pedidosFiltrados = aplicarFiltros(pedidos, filtros);
  
  // Calcular KPIs baseados nos pedidos filtrados
  const kpis = calcularKPIs(pedidosFiltrados);

  useEffect(() => {
    setHasData(pedidos.length > 0);
  }, [pedidos]);

  // Aplicar tema dark/light no documento
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  if (!hasData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <Toaster position="top-right" />
        
        {/* Header */}
        <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">C</span>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Dashboard Claro Empresas
                  </h1>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Gestão da Esteira de Pedidos - Conectado ao Google Sheets
                  </p>
                </div>
              </div>
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Conteúdo principal - Conexão com Google Sheets */}
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Conectando ao Google Sheets
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
              O dashboard está sincronizando automaticamente com a base de dados
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <GoogleSheetsConnector />
          </motion.div>

          {/* Instruções */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-12 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-8"
          >
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Funcionalidades do Dashboard
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="font-medium text-gray-800 dark:text-gray-200">Conexão com Google Sheets</h4>
                <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                  <li>• Atualização automática a cada 30 minutos</li>
                  <li>• Sincronização em tempo real</li>
                  <li>• Sem necessidade de upload manual</li>
                </ul>
              </div>
              <div className="space-y-3">
                <h4 className="font-medium text-gray-800 dark:text-gray-200">Funcionalidades Avançadas</h4>
                <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                  <li>• KPIs e métricas em tempo real</li>
                  <li>• Filtros em todas as colunas</li>
                  <li>• Exportação de dados para CSV</li>
                  <li>• Sistema de anotações por pedido</li>
                </ul>
              </div>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <Toaster position="top-right" />
      
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-lg border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">C</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Dashboard Claro Empresas
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Gestão da Esteira de Pedidos - Conectado ao Google Sheets
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <ExportButton />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {pedidos.length} pedidos carregados
              </span>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Conteúdo principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPIs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <KPIsDashboard kpis={kpis} />
        </motion.div>

        {/* Gráficos */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <GraficosDashboard pedidos={pedidosFiltrados} />
        </motion.div>

        {/* Google Sheets Connector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <GoogleSheetsConnector />
        </motion.div>

        {/* Filtros */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <FiltrosDashboard pedidos={pedidos} />
        </motion.div>

        {/* Tabela de Pedidos */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <TabelaPedidos pedidos={pedidosFiltrados} />
        </motion.div>
      </main>
    </div>
  );
};