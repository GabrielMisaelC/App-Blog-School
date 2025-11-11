import api from './api';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface Pessoa {
  id: number;
  email: string;
  name: string;
  password: string;
  isTeacher: boolean;
  isStudent: boolean;
}

export interface LoginResponse {
  achou: boolean;
  pessoa: Pessoa | null;
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>('/person/login', payload);
  return response.data;
}

export async function getUserById(id: number) {
  const response = await api.get(`/person/${id}`);
  return response.data;
}