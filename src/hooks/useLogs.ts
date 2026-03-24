import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { Log } from '../types';

interface FetchLogsParams {
  page?: number;
  limit?: number;
  search?: string;
  userId?: string;
  action?: string;
  entityType?: string;
  startDate?: string;
  endDate?: string;
}

interface LogsResponse {
  data: Log[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const fetchLogs = async (params: FetchLogsParams): Promise<LogsResponse> => {
  const { data } = await api.get<LogsResponse>('/logs', { params });
  return data;
};

export const useLogs = (params: FetchLogsParams) => {
  return useQuery({
    queryKey: ['logs', params],
    queryFn: () => fetchLogs(params),
    placeholderData: (previousData) => previousData,
  });
};