import axios, { type AxiosError } from 'axios';
import type { Category, CreateCategoryPayload, CreateTodoPayload, Todo } from '../types';

const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string | string[] } | undefined;
    if (data?.message) {
      return Array.isArray(data.message) ? data.message.join(', ') : data.message;
    }
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Something went wrong';
}

interface LoginResponse {
  accessToken: string;
}

export async function register(email: string, password: string): Promise<void> {
  await api.post('/auth/register', { email, password });
}

export async function login(email: string, password: string): Promise<void> {
  const { data } = await api.post<LoginResponse>('/auth/login', { email, password });
  localStorage.setItem('token', data.accessToken);
}

export async function getCategories(): Promise<Category[]> {
  const { data } = await api.get<Category[]>('/categories');
  return data;
}

export async function createCategory(payload: CreateCategoryPayload): Promise<Category> {
  const { data } = await api.post<Category>('/categories', payload);
  return data;
}

export async function updateCategory(id: number, name: string): Promise<Category> {
  const { data } = await api.patch<Category>(`/categories/${id}`, { name });
  return data;
}

export async function deleteCategory(id: number): Promise<void> {
  await api.delete(`/categories/${id}`);
}

export async function getTodos(categoryId?: number): Promise<Todo[]> {
  const params = categoryId !== undefined ? { category: categoryId } : undefined;
  const { data } = await api.get<Todo[]>('/todos', { params });
  return data;
}

export async function createTodo(payload: CreateTodoPayload): Promise<Todo> {
  const { data } = await api.post<Todo>('/todos', payload);
  return data;
}

export async function updateTodo(id: number, completed: boolean): Promise<Todo> {
  const { data } = await api.patch<Todo>(`/todos/${id}`, { completed });
  return data;
}

export async function deleteTodo(id: number): Promise<void> {
  await api.delete(`/todos/${id}`);
}
