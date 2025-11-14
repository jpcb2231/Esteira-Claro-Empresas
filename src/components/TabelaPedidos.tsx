import React, { useState, useMemo } from 'react';
import { 
  Edit, 
  Save, 
  X, 
  Search, 
  Building2, 
  User, 
  Calendar,
  DollarSign,
  Package,
  Info,
  Filter,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { Pedido, AnotacaoPedido } from '../types/pedido';
import { useDashboardStore } from '../stores/dashboardStore';
import { converterReceitaParaNumero } from '../utils/csvUtils';

interface TabelaPedidosProps {
  pedidos: Pedido[];
}

interface FiltroColuna {
  coluna: keyof Pedido;
  valor: string;
  ativo: boolean;
}

export const TabelaPedidos: React.FC<TabelaPedidosProps> = ({ pedidos }) => {
  const { anotacoes, setAnotacao } = useDashboardStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [pedidoEmEdicao, setPedidoEmEdicao] = useState<string | null>(null);
  const [anotacaoTemp, setAnotacaoTemp] = useState('');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [filtrosColuna, setFiltrosColuna] = useState<FiltroColuna[]>([]);
  const [sortConfig, setSortConfig] = useState<{
    coluna: keyof Pedido | null;
    direcao: 'asc' | 'desc';
  }>({ coluna: null, direcao: 'asc' });

  // Obter anotação para um pedido específico
  const getAnotacao = (cnpj: string, cotacao: string): string => {
    const anotacao = anotacoes.find(a => a.cnpj === cnpj && a.cotacao === cotacao);
    return anotacao?.anotacao || '';
  };

  // Adicionar filtro de coluna
  const adicionarFiltroColuna = (coluna: keyof Pedido) => {
    const filtroExistente = filtrosColuna.find(f => f.coluna === coluna);
    if (!filtroExistente) {
      setFiltrosColuna([...filtrosColuna, { coluna, valor: '', ativo: false }]);
    }
  };

  // Atualizar filtro de coluna
  const atualizarFiltroColuna = (coluna: keyof Pedido, valor: string) => {
    setFiltrosColuna(filtrosColuna.map(f => 
      f.coluna === coluna ? { ...f, valor, ativo: valor !== '' } : f
    ));
  };

  // Limpar filtro de coluna
  const limparFiltroColuna = (coluna: keyof Pedido) => {
    setFiltrosColuna(filtrosColuna.filter(f => f.coluna !== coluna));
  };

  // Ordenação
  const handleSort = (coluna: keyof Pedido) => {
    let direcao: 'asc' | 'desc' = 'asc';
    if (sortConfig.coluna === coluna && sortConfig.direcao === 'asc') {
      direcao = 'desc';
    }
    setSortConfig({ coluna, direcao });
  };

  // Filtrar e ordenar pedidos
  const pedidosProcessados = useMemo(() => {
    let pedidosFiltrados = pedidos;

    // Aplicar filtros de coluna
    filtrosColuna.forEach(filtro => {
      if (filtro.ativo && filtro.valor) {
        pedidosFiltrados = pedidosFiltrados.filter(pedido => {
          const valorColuna = String(pedido[filtro.coluna]).toLowerCase();
          return valorColuna.includes(filtro.valor.toLowerCase());
        });
      }
    });

    // Aplicar pesquisa global
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      pedidosFiltrados = pedidosFiltrados.filter(pedido => 
        pedido["RAZÃO SOCIAL"].toLowerCase().includes(term) ||
        pedido.CNPJ.toLowerCase().includes(term) ||
        pedido.COTACAO.toLowerCase().includes(term) ||
        pedido.CONSULTOR.toLowerCase().includes(term) ||
        pedido.CIDADE.toLowerCase().includes(term) ||
        pedido["STATUS DO PEDIDO"].toLowerCase().includes(term)
      );
    }

    // Aplicar ordenação
    if (sortConfig.coluna) {
      pedidosFiltrados = [...pedidosFiltrados].sort((a, b) => {
        const aValor = a[sortConfig.coluna!];
        const bValor = b[sortConfig.coluna!];
        
        if (aValor < bValor) return sortConfig.direcao === 'asc' ? -1 : 1;
        if (aValor > bValor) return sortConfig.direcao === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return pedidosFiltrados;
  }, [pedidos, filtrosColuna, searchTerm, sortConfig]);

  const iniciarEdicaoAnotacao = (pedido: Pedido) => {
    setPedidoEmEdicao(`${pedido.CNPJ}-${pedido.COTACAO}`);
    setAnotacaoTemp(getAnotacao(pedido.CNPJ, pedido.COTACAO));
  };

  const salvarAnotacao = (pedido: Pedido) => {
    setAnotacao(pedido.CNPJ, pedido.COTACAO, anotacaoTemp);
    setPedidoEmEdicao(null);
    setAnotacaoTemp('');
  };

  const cancelarEdicao = () => {
    setPedidoEmEdicao(null);
    setAnotacaoTemp('');
  };

  const getStatusColor = (status: string) => {
    if (status.includes('CONCLUIDO')) return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
    if (status.includes('PENDENTE')) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
    if (status.includes('CANCELADO')) return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
    return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
  };

  const getSortIcon = (coluna: keyof Pedido) => {
    if (sortConfig.coluna !== coluna) return null;
    return sortConfig.direcao === 'asc' ? 
      <ChevronUp className="w-4 h-4" /> : 
      <ChevronDown className="w-4 h-4" />;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
      {/* Barra de pesquisa e controles */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Pesquisar por empresa, CNPJ, cotação, consultor, cidade ou status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {pedidosProcessados.length} de {pedidos.length} pedidos
            </span>
          </div>
        </div>

        {/* Filtros de coluna ativos */}
        {filtrosColuna.some(f => f.ativo) && (
          <div className="flex flex-wrap gap-2">
            {filtrosColuna.filter(f => f.ativo).map(filtro => (
              <div key={String(filtro.coluna)} className="flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400 rounded text-sm">
                <span>{String(filtro.coluna)}:</span>
                <span className="font-medium">{filtro.valor}</span>
                <button
                  onClick={() => limparFiltroColuna(filtro.coluna)}
                  className="ml-1 hover:text-blue-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            <button
              onClick={() => setFiltrosColuna([])}
              className="px-2 py-1 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
            >
              Limpar todos
            </button>
          </div>
        )}
      </div>

      {/* Tabela */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left">
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleSort("RAZÃO SOCIAL")}
                    className="text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-100 flex items-center space-x-1"
                  >
                    <span>Empresa</span>
                    {getSortIcon("RAZÃO SOCIAL")}
                  </button>
                  <button
                    onClick={() => adicionarFiltroColuna("RAZÃO SOCIAL")}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    <Filter className="w-3 h-3" />
                  </button>
                </div>
                {filtrosColuna.find(f => f.coluna === "RAZÃO SOCIAL") && (
                  <input
                    type="text"
                    placeholder="Filtrar empresa..."
                    value={filtrosColuna.find(f => f.coluna === "RAZÃO SOCIAL")?.valor || ''}
                    onChange={(e) => atualizarFiltroColuna("RAZÃO SOCIAL", e.target.value)}
                    className="mt-1 w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-600"
                  />
                )}
              </th>
              
              <th className="px-6 py-3 text-left">
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleSort("COTACAO")}
                    className="text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-100 flex items-center space-x-1"
                  >
                    <span>Cotação</span>
                    {getSortIcon("COTACAO")}
                  </button>
                  <button
                    onClick={() => adicionarFiltroColuna("COTACAO")}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    <Filter className="w-3 h-3" />
                  </button>
                </div>
                {filtrosColuna.find(f => f.coluna === "COTACAO") && (
                  <input
                    type="text"
                    placeholder="Filtrar cotação..."
                    value={filtrosColuna.find(f => f.coluna === "COTACAO")?.valor || ''}
                    onChange={(e) => atualizarFiltroColuna("COTACAO", e.target.value)}
                    className="mt-1 w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-600"
                  />
                )}
              </th>
              
              <th className="px-6 py-3 text-left">
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleSort("CONSULTOR")}
                    className="text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-100 flex items-center space-x-1"
                  >
                    <span>Consultor</span>
                    {getSortIcon("CONSULTOR")}
                  </button>
                  <button
                    onClick={() => adicionarFiltroColuna("CONSULTOR")}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    <Filter className="w-3 h-3" />
                  </button>
                </div>
                {filtrosColuna.find(f => f.coluna === "CONSULTOR") && (
                  <input
                    type="text"
                    placeholder="Filtrar consultor..."
                    value={filtrosColuna.find(f => f.coluna === "CONSULTOR")?.valor || ''}
                    onChange={(e) => atualizarFiltroColuna("CONSULTOR", e.target.value)}
                    className="mt-1 w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-600"
                  />
                )}
              </th>
              
              <th className="px-6 py-3 text-left">
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleSort("CIDADE")}
                    className="text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-100 flex items-center space-x-1"
                  >
                    <span>Cidade</span>
                    {getSortIcon("CIDADE")}
                  </button>
                  <button
                    onClick={() => adicionarFiltroColuna("CIDADE")}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    <Filter className="w-3 h-3" />
                  </button>
                </div>
                {filtrosColuna.find(f => f.coluna === "CIDADE") && (
                  <input
                    type="text"
                    placeholder="Filtrar cidade..."
                    value={filtrosColuna.find(f => f.coluna === "CIDADE")?.valor || ''}
                    onChange={(e) => atualizarFiltroColuna("CIDADE", e.target.value)}
                    className="mt-1 w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-600"
                  />
                )}
              </th>
              
              <th className="px-6 py-3 text-left">
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleSort("QUANTIDADE")}
                    className="text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-100 flex items-center space-x-1"
                  >
                    <span>Quantidade</span>
                    {getSortIcon("QUANTIDADE")}
                  </button>
                </div>
              </th>
              
              <th className="px-6 py-3 text-left">
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleSort("RECEITA")}
                    className="text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-100 flex items-center space-x-1"
                  >
                    <span>Receita</span>
                    {getSortIcon("RECEITA")}
                  </button>
                </div>
              </th>
              
              <th className="px-6 py-3 text-left">
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleSort("STATUS DO PEDIDO")}
                    className="text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider hover:text-gray-700 dark:hover:text-gray-100 flex items-center space-x-1"
                  >
                    <span>Status</span>
                    {getSortIcon("STATUS DO PEDIDO")}
                  </button>
                  <button
                    onClick={() => adicionarFiltroColuna("STATUS DO PEDIDO")}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    <Filter className="w-3 h-3" />
                  </button>
                </div>
                {filtrosColuna.find(f => f.coluna === "STATUS DO PEDIDO") && (
                  <input
                    type="text"
                    placeholder="Filtrar status..."
                    value={filtrosColuna.find(f => f.coluna === "STATUS DO PEDIDO")?.valor || ''}
                    onChange={(e) => atualizarFiltroColuna("STATUS DO PEDIDO", e.target.value)}
                    className="mt-1 w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-600"
                  />
                )}
              </th>
              
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {pedidosProcessados.map((pedido, index) => {
              const chavePedido = `${pedido.CNPJ}-${pedido.COTACAO}`;
              const isExpanded = expandedRow === chavePedido;
              const isEmEdicao = pedidoEmEdicao === chavePedido;
              
              return (
                <React.Fragment key={chavePedido}>
                  <tr className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Building2 className="w-5 h-5 text-gray-400 mr-2" />
                        <div>
                          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {pedido["RAZÃO SOCIAL"]}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            CNPJ: {pedido.CNPJ}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {pedido.COTACAO}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {pedido.DATA}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <User className="w-4 h-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900 dark:text-gray-100">
                          {pedido.CONSULTOR}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {pedido.CIDADE}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Package className="w-4 h-4 text-gray-400 mr-2" />
                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {pedido.QUANTIDADE}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <DollarSign className="w-4 h-4 text-gray-400 mr-2" />
                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {pedido.RECEITA}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(pedido["STATUS DO PEDIDO"])}`}>
                        {pedido["STATUS DO PEDIDO"]}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setExpandedRow(isExpanded ? null : chavePedido)}
                          className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                          <Info className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => iniciarEdicaoAnotacao(pedido)}
                          className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  
                  {/* Linha expandida com detalhes completos e anotações */}
                  {isExpanded && (
                    <tr className="bg-gray-50 dark:bg-gray-700">
                      <td colSpan={8} className="px-6 py-4">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                          {/* Informações completas do cliente e pedido */}
                          <div>
                            <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                              Informações Completas do Cliente
                            </h4>
                            <div className="space-y-3 text-sm bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                              <div className="flex justify-between border-b border-gray-200 dark:border-gray-600 pb-2">
                                <span className="text-gray-600 dark:text-gray-400 font-medium">Razão Social:</span>
                                <span className="text-gray-900 dark:text-gray-100 font-semibold">{pedido["RAZÃO SOCIAL"]}</span>
                              </div>
                              <div className="flex justify-between border-b border-gray-200 dark:border-gray-600 pb-2">
                                <span className="text-gray-600 dark:text-gray-400 font-medium">CNPJ:</span>
                                <span className="text-gray-900 dark:text-gray-100">{pedido.CNPJ}</span>
                              </div>
                              <div className="flex justify-between border-b border-gray-200 dark:border-gray-600 pb-2">
                                <span className="text-gray-600 dark:text-gray-400 font-medium">Representante Legal:</span>
                                <span className="text-gray-900 dark:text-gray-100">{pedido["REP LEGAL"]}</span>
                              </div>
                              <div className="flex justify-between border-b border-gray-200 dark:border-gray-600 pb-2">
                                <span className="text-gray-600 dark:text-gray-400 font-medium">Contato:</span>
                                <span className="text-gray-900 dark:text-gray-100">{pedido.CONTATO}</span>
                              </div>
                              <div className="flex justify-between border-b border-gray-200 dark:border-gray-600 pb-2">
                                <span className="text-gray-600 dark:text-gray-400 font-medium">Cidade:</span>
                                <span className="text-gray-900 dark:text-gray-100">{pedido.CIDADE}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-400 font-medium">Consultor Responsável:</span>
                                <span className="text-gray-900 dark:text-gray-100">{pedido.CONSULTOR}</span>
                              </div>
                            </div>

                            <h5 className="text-md font-semibold text-gray-900 dark:text-gray-100 mt-6 mb-3">
                              Detalhes do Pedido
                            </h5>
                            <div className="space-y-3 text-sm bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                              <div className="flex justify-between border-b border-gray-200 dark:border-gray-600 pb-2">
                                <span className="text-gray-600 dark:text-gray-400 font-medium">Cotação:</span>
                                <span className="text-gray-900 dark:text-gray-100 font-semibold">{pedido.COTACAO}</span>
                              </div>
                              <div className="flex justify-between border-b border-gray-200 dark:border-gray-600 pb-2">
                                <span className="text-gray-600 dark:text-gray-400 font-medium">Data do Pedido:</span>
                                <span className="text-gray-900 dark:text-gray-100">{pedido.DATA}</span>
                              </div>
                              <div className="flex justify-between border-b border-gray-200 dark:border-gray-600 pb-2">
                                <span className="text-gray-600 dark:text-gray-400 font-medium">Tipo do Pedido:</span>
                                <span className="text-gray-900 dark:text-gray-100">{pedido["TIPO DO PEDIDO"]}</span>
                              </div>
                              <div className="flex justify-between border-b border-gray-200 dark:border-gray-600 pb-2">
                                <span className="text-gray-600 dark:text-gray-400 font-medium">Quantidade de Linhas:</span>
                                <span className="text-gray-900 dark:text-gray-100 font-semibold">{pedido.QUANTIDADE}</span>
                              </div>
                              <div className="flex justify-between border-b border-gray-200 dark:border-gray-600 pb-2">
                                <span className="text-gray-600 dark:text-gray-400 font-medium">Receita Contratada:</span>
                                <span className="text-gray-900 dark:text-gray-100 font-semibold text-green-600 dark:text-green-400">{pedido.RECEITA}</span>
                              </div>
                              <div className="flex justify-between border-b border-gray-200 dark:border-gray-600 pb-2">
                                <span className="text-gray-600 dark:text-gray-400 font-medium">Status Atual:</span>
                                <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(pedido["STATUS DO PEDIDO"])}`}>
                                  {pedido["STATUS DO PEDIDO"]}
                                </span>
                              </div>
                              <div className="flex justify-between border-b border-gray-200 dark:border-gray-600 pb-2">
                                <span className="text-gray-600 dark:text-gray-400 font-medium">Data de Aprovação:</span>
                                <span className="text-gray-900 dark:text-gray-100">{pedido["DATA APROVACAO"]}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-400 font-medium">Data de Ativação:</span>
                                <span className="text-gray-900 dark:text-gray-100">{pedido["DATA DA ATIVACAO"]}</span>
                              </div>
                            </div>
                          </div>

                          {/* Anotações */}
                          <div>
                            <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                              Anotações do Pedido
                            </h4>
                            {isEmEdicao ? (
                              <div className="space-y-3">
                                <textarea
                                  value={anotacaoTemp}
                                  onChange={(e) => setAnotacaoTemp(e.target.value)}
                                  placeholder="Adicione suas anotações sobre este pedido..."
                                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  rows={6}
                                />
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => salvarAnotacao(pedido)}
                                    className="flex items-center gap-2 px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded text-sm transition-colors duration-200"
                                  >
                                    <Save className="w-4 h-4" />
                                    Salvar Anotação
                                  </button>
                                  <button
                                    onClick={cancelarEdicao}
                                    className="flex items-center gap-2 px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white rounded text-sm transition-colors duration-200"
                                  >
                                    <X className="w-4 h-4" />
                                    Cancelar
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600 min-h-[100px]">
                                  <p className="text-sm text-gray-700 dark:text-gray-300">
                                    {getAnotacao(pedido.CNPJ, pedido.COTACAO) || 'Nenhuma anotação registrada para este pedido. Clique em "Editar Anotação" para adicionar suas observações.'}
                                  </p>
                                </div>
                                <button
                                  onClick={() => iniciarEdicaoAnotacao(pedido)}
                                  className="flex items-center gap-2 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition-colors duration-200"
                                >
                                  <Edit className="w-4 h-4" />
                                  Editar Anotação
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
        
        {pedidosProcessados.length === 0 && (
          <div className="text-center py-12">
            <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">
              Nenhum pedido encontrado com os critérios de pesquisa e filtros aplicados
            </p>
          </div>
        )}
      </div>

      {/* Resumo */}
      <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700 border-t border-gray-200 dark:border-gray-600">
        <div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400">
          <span>
            Mostrando {pedidosProcessados.length} de {pedidos.length} pedidos
          </span>
          <span>
            Total de linhas: {pedidosProcessados.reduce((sum, pedido) => sum + pedido.QUANTIDADE, 0)}
          </span>
        </div>
      </div>
    </div>
  );
};