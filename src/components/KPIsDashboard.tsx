import React from 'react';
import { TrendingUp, TrendingDown, Users, DollarSign, Package, CheckCircle } from 'lucide-react';
import { KPIs } from '../types/pedido';
import { motion } from 'framer-motion';

interface KPIsDashboardProps {
  kpis: KPIs;
}

export const KPIsDashboard: React.FC<KPIsDashboardProps> = ({ kpis }) => {
  const cards = [
    {
      title: 'Total de Pedidos',
      value: kpis.totalPedidos.toLocaleString('pt-BR'),
      icon: Package,
      color: 'blue',
      delay: 0
    },
    {
      title: 'Total de Linhas',
      value: kpis.totalLinhas.toLocaleString('pt-BR'),
      icon: Users,
      color: 'green',
      delay: 0.1
    },
    {
      title: 'Receita Total',
      value: `R$ ${kpis.receitaTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'purple',
      delay: 0.2
    },
    {
      title: 'Média Linhas/Pedido',
      value: kpis.mediaLinhasPorPedido.toFixed(1),
      icon: TrendingUp,
      color: 'orange',
      delay: 0.3
    },
    {
      title: 'Taxa de Conclusão',
      value: `${kpis.taxaConclusao.toFixed(1)}%`,
      icon: CheckCircle,
      color: kpis.taxaConclusao >= 80 ? 'green' : kpis.taxaConclusao >= 60 ? 'yellow' : 'red',
      delay: 0.4
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800',
      green: 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800',
      purple: 'bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-800',
      orange: 'bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-800',
      yellow: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800',
      red: 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: card.delay }}
            className={`p-6 rounded-xl border-2 ${getColorClasses(card.color)} hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1`}
          >
            <div className="flex items-center justify-between mb-4">
              <Icon className="w-8 h-8" />
              <div className="text-2xl font-bold">
                {card.value}
              </div>
            </div>
            <h3 className="text-sm font-medium opacity-80">
              {card.title}
            </h3>
          </motion.div>
        );
      })}
    </div>
  );
};