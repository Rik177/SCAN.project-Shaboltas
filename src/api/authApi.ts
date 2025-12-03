import axios from 'axios';
import type { LoginRequest, LoginResponse } from '../types';

const API_BASE_URL = 'https://gateway.scan-interfax.ru/api/v1';


const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});


export const login = async (credentials: LoginRequest): Promise<LoginResponse> => {
  try {
    const response = await apiClient.post<LoginResponse>('/account/login', credentials);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {

      if (error.response) {

        throw new Error(error.response.data?.message || `Ошибка авторизации: ${error.response.status}`);
      } else if (error.request) {

        throw new Error('Не удалось подключиться к серверу. Проверьте подключение к интернету.');
      }
    }
    throw error;
  }
};


export const isAuthenticated = (): boolean => {
  const token = localStorage.getItem('accessToken');
  const expire = localStorage.getItem('tokenExpire');
  
  if (!token || !expire) {
    return false;
  }
  

  const expireDate = new Date(expire);
  const now = new Date();
  
  return expireDate > now;
};


export const logout = (): void => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('tokenExpire');
};

export default { login, isAuthenticated, logout };

