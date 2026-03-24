import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { Team, TeamMetrics } from '../types';

interface FetchTeamsParams {
  page?: number;
  limit?: number;
  search?: string;
}

interface TeamsResponse {
  data: Team[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const fetchTeams = async (params: FetchTeamsParams): Promise<TeamsResponse> => {
  const { data } = await api.get<TeamsResponse>('/teams', { params });
  return data;
};

const fetchTeamById = async (id: string): Promise<Team> => {
  const { data } = await api.get<Team>(`/teams/${id}`);
  return data;
};

const fetchTeamMetrics = async (id: string): Promise<TeamMetrics> => {
  const { data } = await api.get<TeamMetrics>(`/teams/${id}/metrics`);
  return data;
};

const createTeam = async (team: Omit<Team, 'id' | 'createdAt' | 'updatedAt' | 'memberCount'>) => {
  const { data } = await api.post<Team>('/teams', team);
  return data;
};

const updateTeam = async ({ id, ...team }: Partial<Team> & { id: string }) => {
  const { data } = await api.put<Team>(`/teams/${id}`, team);
  return data;
};

const deleteTeam = async (id: string) => {
  await api.delete(`/teams/${id}`);
};

const addMember = async ({ teamId, userId }: { teamId: string; userId: string }) => {
  const { data } = await api.post(`/teams/${teamId}/members`, { userId });
  return data;
};

const removeMember = async ({ teamId, userId }: { teamId: string; userId: string }) => {
  const { data } = await api.delete(`/teams/${teamId}/members/${userId}`);
  return data;
};

export const useTeams = (params: FetchTeamsParams = {}) => {
  return useQuery({
    queryKey: ['teams', params],
    queryFn: () => fetchTeams(params),
    placeholderData: (previousData) => previousData,
  });
};

export const useTeam = (id: string) => {
  return useQuery({
    queryKey: ['team', id],
    queryFn: () => fetchTeamById(id),
    enabled: !!id,
  });
};

export const useTeamMetrics = (id: string) => {
  return useQuery({
    queryKey: ['teamMetrics', id],
    queryFn: () => fetchTeamMetrics(id),
    enabled: !!id,
  });
};

export const useCreateTeam = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: createTeam,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
    },
  });
};

export const useUpdateTeam = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: updateTeam,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['team', variables.id] });
    },
  });
};

export const useDeleteTeam = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: deleteTeam,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
    },
  });
};

export const useAddMember = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: addMember,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['team', variables.teamId] });
      queryClient.invalidateQueries({ queryKey: ['teamMetrics', variables.teamId] });
    },
  });
};

export const useRemoveMember = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: removeMember,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['team', variables.teamId] });
      queryClient.invalidateQueries({ queryKey: ['teamMetrics', variables.teamId] });
    },
  });
};