import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Pedido } from '../types/pedido';
import { converterReceitaParaNumero } from '../utils/csvUtils';

interface GraficosDashboardProps {
  pedidos: Pedido[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

export const GraficosDashboard: React.FC<GraficosDashboardProps> = ({ pedidos }) => {
  // Dados para gráfico de barras - Pedidos por status
  const pedidosPorStatus = pedidos.reduce((acc, pedido) => {
    const status = pedido["STATUS DO PEDIDO"];
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const dadosStatus = Object.entries(pedidosPorStatus).map(([status, quantidade]) => ({
    status,
    quantidade
  }));

  // Dados para gráfico de pizza - Distribuição por tipo de pedido
  const pedidosPorTipo = pedidos.reduce((acc, pedido) => {
    const tipo = pedido["TIPO DO PEDIDO"];
    acc[tipo] = (acc[tipo] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const dadosTipo = Object.entries(pedidosPorTipo).map(([tipo, quantidade]) => ({
    tipo,
    quantidade
  }));

  // Dados para gráfico de linha - Receita por data
  const receitaPorData = pedidos.reduce((acc, pedido) => {
    const data = pedido.DATA;
    const receita = converterReceitaParaNumero(pedido.RECEITA);
    acc[data] = (acc[data] || 0) + receita;
    return acc;
  }, {} as Record<string, number>);

  const dadosReceita = Object.entries(receitaPorData)
    .sort(([a], [b]) => new Date(a.split('/').reverse().join('-')).getTime() - new Date(b.split('/').reverse().join('-')).getTime())
    .map(([data, receita]) => ({
      data,
      receita: receita.toFixed(2)
    }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      {/* Gráfico de Barras - Status dos Pedidos */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">
          Pedidos por Status
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={dadosStatus}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="status" tick={{ fontSize: 12 }} />
            <YAxis />
            <Tooltip />
            <Bar dataKey="quantidade" fill="#0088FE" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico de Pizza - Tipos de Pedido */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">
          Distribuição por Tipo de Pedido
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={dadosTipo}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ tipo, percent }) => `${tipo} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="quantidade"
            >
              {dadosTipo.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico de Linha - Receita por Data */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg lg:col-span-2">
        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">
          Evolução da Receita
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={dadosReceita}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="data" />
            <YAxis />
            <Tooltip formatter={(value) => [`R$ ${value}`, 'Receita']} />
            <Line 
              type="monotone" 
              dataKey="receita" 
              stroke="#00C49F" 
              strokeWidth={3}
              dot={{ fill: '#00C49F', strokeWidth: 2, r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};