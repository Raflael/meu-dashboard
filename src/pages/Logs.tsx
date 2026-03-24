import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  Search,
  Filter,
  Download,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  X,
  User,
  LogIn,
  LogOut,
  PlusCircle,
  Edit,
  Trash2,
  Eye,
  FileText,
  CheckCircle
} from 'lucide-react';

// Mock de logs para teste
const mockLogs = [
  {
    id: '1',
    userId: '1',
    userName: 'Admin User',
    userEmail: 'admin@email.com',
    action: 'login',
    entityType: 'user',
    entityId: '1',
    entityName: 'Admin User',
    details: 'Usuário realizou login no sistema',
    ipAddress: '192.168.1.100',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    userId: '1',
    userName: 'Admin User',
    userEmail: 'admin@email.com',
    action: 'create',
    entityType: 'user',
    entityId: '2',
    entityName: 'Novo Usuário',
    details: 'Criou um novo usuário',
    ipAddress: '192.168.1.100',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: '3',
    userId: '2',
    userName: 'João Silva',
    userEmail: 'joao@email.com',
    action: 'login',
    entityType: 'user',
    entityId: '2',
    entityName: 'João Silva',
    details: 'Usuário realizou login no sistema',
    ipAddress: '192.168.1.101',
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: '4',
    userId: '1',
    userName: 'Admin User',
    userEmail: 'admin@email.com',
    action: 'update',
    entityType: 'user',
    entityId: '3',
    entityName: 'Usuário Editado',
    details: 'Atualizou informações do usuário',
    ipAddress: '192.168.1.100',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: '5',
    userId: '3',
    userName: 'Maria Santos',
    userEmail: 'maria@email.com',
    action: 'logout',
    entityType: 'user',
    entityId: '3',
    entityName: 'Maria Santos',
    details: 'Usuário realizou logout',
    ipAddress: '192.168.1.102',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
];

const Logs = () => {
  const { user: currentUser } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const limit = 20;

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'login':
        return <LogIn size={16} className="text-emerald-500" />;
      case 'logout':
        return <LogOut size={16} className="text-slate-500" />;
      case 'create':
        return <PlusCircle size={16} className="text-blue-500" />;
      case 'update':
        return <Edit size={16} className="text-amber-500" />;
      case 'delete':
        return <Trash2 size={16} className="text-rose-500" />;
      default:
        return <Eye size={16} className="text-slate-500" />;
    }
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'login': return 'Login';
      case 'logout': return 'Logout';
      case 'create': return 'Criação';
      case 'update': return 'Atualização';
      case 'delete': return 'Exclusão';
      default: return action;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'login': return 'text-emerald-600 bg-emerald-50';
      case 'logout': return 'text-slate-600 bg-slate-100';
      case 'create': return 'text-blue-600 bg-blue-50';
      case 'update': return 'text-amber-600 bg-amber-50';
      case 'delete': return 'text-rose-600 bg-rose-50';
      default: return 'text-slate-600 bg-slate-100';
    }
  };

  const getEntityTypeLabel = (type: string) => {
    switch (type) {
      case 'user': return 'Usuário';
      case 'team': return 'Equipe';
      case 'lead': return 'Lead';
      case 'negotiation': return 'Negociação';
      case 'client': return 'Cliente';
      default: return type;
    }
  };

  const handleExport = () => {
    // Criar o conteúdo CSV
    const csvHeaders = ['ID', 'Usuário', 'Email', 'Ação', 'Tipo', 'Entidade', 'Detalhes', 'IP', 'Data'];
    const csvRows = filteredLogs.map(log => [
      log.id,
      log.userName,
      log.userEmail,
      log.action,
      log.entityType,
      log.entityName || '-',
      log.details,
      log.ipAddress,
      format(new Date(log.createdAt), "dd/MM/yyyy HH:mm:ss", { locale: ptBR }),
    ]);

    const csvContent = [csvHeaders, ...csvRows].map(row => row.join(',')).join('\n');
    
    // Criar blob e download
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `logs_${format(new Date(), "yyyy-MM-dd_HH-mm")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // Mostrar mensagem de sucesso
    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 3000);
  };

  // Filtrar logs
  let filteredLogs = mockLogs;
  if (search) {
    filteredLogs = mockLogs.filter(log => 
      log.userName.toLowerCase().includes(search.toLowerCase()) ||
      log.userEmail.toLowerCase().includes(search.toLowerCase()) ||
      log.details.toLowerCase().includes(search.toLowerCase()) ||
      log.action.toLowerCase().includes(search.toLowerCase())
    );
  }

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, filteredLogs.length);
  const paginatedLogs = filteredLogs.slice(startItem - 1, endItem);
  const totalPages = Math.ceil(filteredLogs.length / limit);

  // Verificar permissão (apenas admin)
  if (currentUser?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-8 text-center">
            <AlertCircle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
            <h2 className="text-lg font-semibold text-amber-700">Acesso Restrito</h2>
            <p className="text-sm text-amber-600 mt-2">
              Apenas administradores podem acessar os logs do sistema.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-800">Logs do Sistema</h1>
            <p className="text-sm text-slate-500 mt-1">
              Histórico completo de ações dos usuários
            </p>
          </div>
          <button
            onClick={handleExport}
            className="bg-[#0F3B5E] text-white px-4 py-2 rounded-lg hover:bg-[#1E5A7A] transition-colors duration-200 font-medium text-sm flex items-center space-x-2"
          >
            <Download size={18} />
            <span>Exportar CSV</span>
          </button>
        </div>

        {/* Mensagem de sucesso */}
        {exportSuccess && (
          <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-center text-emerald-700">
            <CheckCircle size={20} className="mr-3 flex-shrink-0" />
            <span className="text-sm">Logs exportados com sucesso!</span>
          </div>
        )}

        {/* Busca e Filtros */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 mb-6">
          <div className="p-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Buscar por usuário, ação ou detalhes..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="border border-slate-200 rounded-lg px-4 py-2 pl-10 w-full focus:outline-none focus:ring-2 focus:ring-[#0F3B5E]/20 focus:border-[#0F3B5E]"
                />
                <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="bg-white text-slate-700 px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors duration-200 font-medium text-sm flex items-center space-x-2"
              >
                <Filter size={16} />
                <span>Filtros</span>
              </button>
            </div>

            {showFilters && (
              <div className="mt-4 text-sm text-slate-500 p-4 bg-slate-50 rounded-lg">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Usuário</label>
                    <select className="border border-slate-200 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-[#0F3B5E]/20 focus:border-[#0F3B5E]">
                      <option value="">Todos</option>
                      <option value="admin">Admin User</option>
                      <option value="joao">João Silva</option>
                      <option value="maria">Maria Santos</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Ação</label>
                    <select className="border border-slate-200 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-[#0F3B5E]/20 focus:border-[#0F3B5E]">
                      <option value="">Todas</option>
                      <option value="login">Login</option>
                      <option value="logout">Logout</option>
                      <option value="create">Criação</option>
                      <option value="update">Atualização</option>
                      <option value="delete">Exclusão</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Lista de Logs */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {filteredLogs.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">Nenhum log encontrado</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-50 border-y border-slate-200">
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Data/Hora</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Usuário</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Ação</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Detalhes</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">IP</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {paginatedLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-slate-800">
                            {format(new Date(log.createdAt), "dd/MM/yyyy", { locale: ptBR })}
                          </div>
                          <div className="text-xs text-slate-500">
                            {format(new Date(log.createdAt), "HH:mm:ss", { locale: ptBR })}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-[#0F3B5E]/10 rounded-lg flex items-center justify-center">
                              <User size={14} className="text-[#0F3B5E]" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-slate-800">{log.userName}</p>
                              <p className="text-xs text-slate-500">{log.userEmail}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getActionColor(log.action)}`}>
                            {getActionIcon(log.action)}
                            <span>{getActionLabel(log.action)}</span>
                          </span>
                          <div className="text-xs text-slate-500 mt-1">
                            {getEntityTypeLabel(log.entityType)}
                            {log.entityName && `: ${log.entityName}`}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-slate-600">{log.details}</p>
                          <div className="flex items-center space-x-2 text-xs text-slate-400 mt-1">
                            <FileText size={12} />
                            <span>ID: {log.entityId || '-'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <code className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">
                            {log.ipAddress}
                          </code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Paginação */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between">
                  <p className="text-sm text-slate-600">
                    Mostrando {startItem}-{endItem} de {filteredLogs.length} logs
                  </p>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setPage(page - 1)}
                      disabled={page === 1}
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <span className="text-sm text-slate-600 px-2">
                      Página {page} de {totalPages}
                    </span>
                    <button
                      onClick={() => setPage(page + 1)}
                      disabled={page === totalPages}
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="mt-6 text-xs text-slate-400 text-center">
          <p>Total de registros: {filteredLogs.length} logs | Página {page} de {totalPages}</p>
        </div>
      </main>
    </div>
  );
};

export default Logs;