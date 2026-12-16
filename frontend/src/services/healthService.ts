import { apiClient } from './apiClient';

export interface HealthStatus {
  status: string;
}

export async function getHealthStatus(): Promise<HealthStatus> {
  const response = await apiClient.get<HealthStatus>('/health');
  return response.data;
}
