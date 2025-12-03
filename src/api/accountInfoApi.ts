import axios from 'axios';
import type { IInfoResponse } from '../types';

const API_BASE_URL = 'https://gateway.scan-interfax.ru/api/v1';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const info = async (): Promise<IInfoResponse> => { 
    try { 
        const response = await apiClient.get<IInfoResponse>('/account/info');
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
        if (error.response) {
            throw new Error(error.response.data?.message || `Ошибка получения данных: ${error.response.status}`);
        } else if (error.request) {
            throw new Error('Не удалось подключиться к серверу. Проверьте подключение к интернету.');
        }
        }
        throw error;
    }
}