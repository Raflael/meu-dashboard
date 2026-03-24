import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import { useTeams, useCreateTeam, useUpdateTeam, useDeleteTeam, useTeamMetrics, useAddMember, useRemoveMember } from '../hooks/useTeams';
import { useUsers } from '../hooks/useUsers';
import { Team } from '../types';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Check,
  AlertCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Users as UsersIcon,
  Building2,
  UserPlus,
  UserMinus,
  BarChart3
} from 'lucide-react';

const Teams = () => {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin';
  const isGerente = currentUser?.role === 'gerente' || currentUser?.role === 'gerente_geral';
  
  // Estados de listagem
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [showMetricsModal, setShowMetricsModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const limit = 10;

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    managerId: '',
  });

  const { data, isLoading, error } = useTeams({
    page,
    limit,
    search,
  });

  const { data: users } = useUsers({ limit: 100 });
  const createTeam = useCreateTeam();
  const updateTeam = useUpdateTeam();
  const deleteTeam = useDeleteTeam();
  const addMember = useAddMember();
  const removeMember = useRemoveMember();
  const { data: metrics, isLoading: metricsLoading } = useTeamMetrics(selectedTeam?.id || '');

  // Filtrar usuários atendentes e gerentes (para escolher gerente da equipe)
  const availableManagers = users?.data?.filter(u => 
    u.role === 'gerente' || u.role === 'gerente_geral' || u.role === 'admin'
  ) || [];

  // Filtrar usuários sem equipe para adicionar
  const availableMembers = users?.data?.filter(u => 
    !u.teamId && u.active && u.role !== 'admin'
  ) || [];

  // Membros atuais da equipe
  const currentMembers = users?.data?.filter(u => 
    selectedTeam?.members?.includes(u.id)
  ) || [];

  const handleOpenTeamModal = (team?: Team) => {
    if (team) {
      setSelectedTeam(team);
      setFormData({
        name: team.name,
        description: team.description || '',
        managerId: team.managerId || '',
      });
    } else {
      setSelectedTeam(null);
      setFormData({
        name: '',
        description: '',
        managerId: '',
      });
    }
    setShowTeamModal(true);
  };

  const handleCloseTeamModal = () => {
    setShowTeamModal(false);
    setSelectedTeam(null);
  };

  const handleSubmitTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (selectedTeam) {
        // Atualizar equipe existente
        await updateTeam.mutateAsync({
          id: selectedTeam.id,
          name: formData.name,
          description: formData.description,
          managerId: formData.managerId,
        });
      } else {
        // Criar nova equipe - adicionar o campo members obrigatório
        await createTeam.mutateAsync({
          name: formData.name,
          description: formData.description,
          managerId: formData.managerId,
          members: [], // <-- ADICIONADO: array vazio de membros
        });
      }
      handleCloseTeamModal();
    } catch (error) {
      console.error('Erro ao salvar equipe:', error);
    }
  };

  const handleDeleteTeam = async (id: string) => {
    try {
      await deleteTeam.mutateAsync(id);
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Erro ao excluir equipe:', error);
    }
  };

  const handleAddMember = async (userId: string) => {
    if (!selectedTeam) return;
    try {
      await addMember.mutateAsync({
        teamId: selectedTeam.id,
        userId,
      });
    } catch (error) {
      console.error('Erro ao adicionar membro:', error);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!selectedTeam) return;
    try {
      await removeMember.mutateAsync({
        teamId: selectedTeam.id,
        userId,
      });
    } catch (error) {
      console.error('Erro ao remover membro:', error);
    }
  };

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, data?.total || 0);

  // Verificar permissão
  if (!isAdmin && !isGerente) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-8 text-center">
            <AlertCircle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
            <h2 className="text-lg font-semibold text-amber-700">Acesso Restrito</h2>
            <p className="text-sm text-amber-600 mt-2">
              Você não tem permissão para acessar esta página.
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
            <h1 className="text-2xl font-semibold text-slate-800">Equipes</h1>
            <p className="text-sm text-slate-500 mt-1">
              Gerencie as equipes do sistema
            </p>
          </div>
          {(isAdmin || isGerente) && (
            <button
              onClick={() => handleOpenTeamModal()}
              className="bg-[#0F3B5E] text-white px-4 py-2 rounded-lg hover:bg-[#1E5A7A] transition-colors duration-200 font-medium text-sm flex items-center space-x-2"
            >
              <Plus size={18} />
              <span>Nova Equipe</span>
            </button>
          )}
        </div>

        {/* Busca */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 mb-6">
          <div className="p-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar equipe..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-slate-200 rounded-lg px-4 py-2 pl-10 w-full focus:outline-none focus:ring-2 focus:ring-[#0F3B5E]/20 focus:border-[#0F3B5E]"
              />
              <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            </div>
          </div>
        </div>

        {/* Lista de equipes */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <div className="col-span-full p-12 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-[#0F3B5E] mx-auto mb-4" />
              <p className="text-sm text-slate-500">Carregando equipes...</p>
            </div>
          ) : error ? (
            <div className="col-span-full p-12 text-center">
              <AlertCircle className="h-12 w-12 text-rose-500 mx-auto mb-4" />
              <p className="text-rose-600">Erro ao carregar equipes</p>
            </div>
          ) : data?.data.length === 0 ? (
            <div className="col-span-full p-12 text-center">
              <Building2 className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">Nenhuma equipe encontrada</p>
              {(isAdmin || isGerente) && (
                <button
                  onClick={() => handleOpenTeamModal()}
                  className="mt-4 text-[#0F3B5E] hover:text-[#1E5A7A] text-sm font-medium"
                >
                  + Criar primeira equipe
                </button>
              )}
            </div>
          ) : (
            data?.data.map((team) => (
              <div key={team.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-[#0F3B5E]/10 rounded-lg flex items-center justify-center">
                        <Building2 size={20} className="text-[#0F3B5E]" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-slate-800">{team.name}</h3>
                        {team.description && (
                          <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{team.description}</p>
                        )}
                      </div>
                    </div>
                    {(isAdmin || isGerente) && (
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleOpenTeamModal(team)}
                          className="p-1 text-slate-400 hover:text-[#0F3B5E] transition-colors"
                          title="Editar"
                        >
                          <Edit2 size={16} />
                        </button>
                        {deleteConfirm === team.id ? (
                          <>
                            <button
                              onClick={() => handleDeleteTeam(team.id)}
                              className="p-1 text-emerald-600 hover:text-emerald-700 transition-colors"
                              title="Confirmar exclusão"
                            >
                              <Check size={16} />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(null)}
                              className="p-1 text-rose-600 hover:text-rose-700 transition-colors"
                              title="Cancelar"
                            >
                              <X size={16} />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirm(team.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                            title="Excluir"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                    <div className="flex items-center space-x-2 text-sm text-slate-600">
                      <UsersIcon size={16} className="text-slate-400" />
                      <span>{team.memberCount || 0} membros</span>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          setSelectedTeam(team);
                          setShowMembersModal(true);
                        }}
                        className="text-xs text-[#0F3B5E] hover:text-[#1E5A7A] font-medium flex items-center space-x-1"
                      >
                        <UserPlus size={12} />
                        <span>Gerenciar</span>
                      </button>
                      <button
                        onClick={() => {
                          setSelectedTeam(team);
                          setShowMetricsModal(true);
                        }}
                        className="text-xs text-slate-500 hover:text-slate-700 font-medium flex items-center space-x-1"
                      >
                        <BarChart3 size={12} />
                        <span>Métricas</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Paginação */}
        {data && data.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Mostrando {startItem}-{endItem} de {data.total}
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
                Página {page} de {data.totalPages}
              </span>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === data.totalPages}
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Modal de criação/edição de equipe */}
      {showTeamModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-800">
                {selectedTeam ? 'Editar Equipe' : 'Nova Equipe'}
              </h3>
              <button
                onClick={handleCloseTeamModal}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitTeam} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Nome da Equipe *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="border border-slate-200 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-[#0F3B5E]/20 focus:border-[#0F3B5E]"
                  placeholder="Ex: Vendas Centro"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Descrição
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="border border-slate-200 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-[#0F3B5E]/20 focus:border-[#0F3B5E]"
                  rows={3}
                  placeholder="Descrição da equipe..."
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Gerente da Equipe
                </label>
                <select
                  value={formData.managerId}
                  onChange={(e) => setFormData({ ...formData, managerId: e.target.value })}
                  className="border border-slate-200 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-[#0F3B5E]/20 focus:border-[#0F3B5E]"
                >
                  <option value="">Selecione um gerente</option>
                  {availableManagers.map((manager) => (
                    <option key={manager.id} value={manager.id}>
                      {manager.name} ({manager.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-4 flex items-center space-x-3">
                <button
                  type="submit"
                  disabled={createTeam.isPending || updateTeam.isPending}
                  className="bg-[#0F3B5E] text-white px-4 py-2 rounded-lg hover:bg-[#1E5A7A] transition-colors duration-200 font-medium text-sm flex-1 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {(createTeam.isPending || updateTeam.isPending) ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Salvando...</span>
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      <span>Salvar</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCloseTeamModal}
                  className="bg-white text-slate-700 px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors duration-200 font-medium text-sm flex-1"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de gerenciamento de membros */}
      {showMembersModal && selectedTeam && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">
                  {selectedTeam.name} - Membros
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Gerencie os integrantes da equipe
                </p>
              </div>
              <button
                onClick={() => setShowMembersModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {/* Membros atuais */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-slate-700 mb-3 flex items-center">
                  <UsersIcon size={16} className="mr-2" />
                  Membros ({selectedTeam.members?.length || 0})
                </h4>
                <div className="space-y-2">
                  {currentMembers.map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-slate-800">{member.name}</p>
                        <p className="text-xs text-slate-500">{member.email}</p>
                      </div>
                      <button
                        onClick={() => handleRemoveMember(member.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                        title="Remover"
                      >
                        <UserMinus size={16} />
                      </button>
                    </div>
                  ))}
                  {currentMembers.length === 0 && (
                    <p className="text-sm text-slate-500 text-center py-4">
                      Nenhum membro nesta equipe
                    </p>
                  )}
                </div>
              </div>

              {/* Adicionar novos membros */}
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-3 flex items-center">
                  <UserPlus size={16} className="mr-2" />
                  Adicionar membros
                </h4>
                <div className="space-y-2">
                  {availableMembers.map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-slate-800">{member.name}</p>
                        <p className="text-xs text-slate-500">{member.email}</p>
                      </div>
                      <button
                        onClick={() => handleAddMember(member.id)}
                        className="p-1 text-slate-400 hover:text-emerald-600 transition-colors"
                        title="Adicionar"
                      >
                        <UserPlus size={16} />
                      </button>
                    </div>
                  ))}
                  {availableMembers.length === 0 && (
                    <p className="text-sm text-slate-500 text-center py-4">
                      Todos os usuários já estão em equipes
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50">
              <button
                onClick={() => setShowMembersModal(false)}
                className="bg-white text-slate-700 px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors duration-200 font-medium text-sm w-full"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de métricas da equipe */}
      {showMetricsModal && selectedTeam && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-800">
                  Métricas - {selectedTeam.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Desempenho da equipe
                </p>
              </div>
              <button
                onClick={() => setShowMetricsModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {metricsLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-[#0F3B5E]" />
                </div>
              ) : metrics ? (
                <div className="space-y-6">
                  {/* KPIs da equipe */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-xs text-slate-500">Total de Leads</p>
                      <p className="text-2xl font-bold text-slate-800">{metrics.totalLeads}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-xs text-slate-500">Conversões</p>
                      <p className="text-2xl font-bold text-emerald-600">{metrics.convertedLeads}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-xs text-slate-500">Taxa de Conversão</p>
                      <p className="text-2xl font-bold text-indigo-600">{metrics.conversionRate.toFixed(1)}%</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-xs text-slate-500">Receita</p>
                      <p className="text-2xl font-bold text-emerald-600">
                        R$ {metrics.totalRevenue.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {/* Top performers */}
                  <div>
                    <h4 className="text-sm font-medium text-slate-700 mb-3">Top Performers</h4>
                    <div className="space-y-3">
                      {metrics.topPerformers.map((performer, idx) => (
                        <div key={performer.userId} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <span className="text-lg font-bold text-slate-400 w-6">#{idx + 1}</span>
                            <div>
                              <p className="text-sm font-medium text-slate-800">{performer.name}</p>
                              <p className="text-xs text-slate-500">{performer.leads} leads · {performer.conversions} conversões</p>
                            </div>
                          </div>
                          <span className="text-sm font-semibold text-emerald-600">
                            {((performer.conversions / performer.leads) * 100).toFixed(0)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-center text-slate-500 py-8">Erro ao carregar métricas</p>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50">
              <button
                onClick={() => setShowMetricsModal(false)}
                className="bg-white text-slate-700 px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors duration-200 font-medium text-sm w-full"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Teams;