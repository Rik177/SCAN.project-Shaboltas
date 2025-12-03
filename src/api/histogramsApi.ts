import axios from 'axios';
import type { IHistogramsRequest, IHistogramsResponse } from '../types';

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

const histograms = async (settings: IHistogramsRequest): Promise<IHistogramsResponse> => { 
    try {
        const response = await apiClient.post<IHistogramsResponse>('/objectsearch/histograms', settings);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            if (error.response) {
                const errorData = error.response.data;
                let errorMessage = 'Ошибка валидации запроса';
                
                if (errorData?.message) {
                    errorMessage = errorData.message;
                } else if (errorData?.errors) {
                    const errors = Array.isArray(errorData.errors) 
                        ? errorData.errors.join(', ')
                        : JSON.stringify(errorData.errors);
                    errorMessage = `Ошибки валидации: ${errors}`;
                } else if (errorData) {
                    errorMessage = `Ошибка: ${JSON.stringify(errorData)}`;
                } else {
                    errorMessage = `Ошибка получения данных: ${error.response.status}`;
                }
                
                console.error('Ошибка API:', {
                    status: error.response.status,
                    statusText: error.response.statusText,
                    data: errorData,
                    headers: error.response.headers
                });
                console.error('Полный ответ об ошибке:', JSON.stringify(errorData, null, 2));
                
                throw new Error(errorMessage);
            } else if (error.request) {
                throw new Error('Не удалось подключиться к серверу. Проверьте подключение к интернету.');
            }
        }
        throw error;
    }
}

export default histograms;
