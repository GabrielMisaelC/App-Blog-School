import api from './api';

export interface CreatePostDto {
  title: string;
  content?: string;
  published: boolean;
  personid: number;
}

export const postApi = {
  create: async (data: CreatePostDto) => {
    const response = await api.post('/post', data);
    return response.data;
  },

  findAll: async () => {
    const response = await api.get('/post/all');
    return response.data;
  },

  findOne: async (id: number) => {
    const response = await api.get(`/post/${id}`);
    return response.data;
  },

  update: async (id: number, data: Partial<CreatePostDto>) => {
    const response = await api.patch(`/post/${id}`, data);
    return response.data;
  },

  remove: async (id: number) => {
    const response = await api.delete(`/post/${id}`);
    return response.data;
  },

  search: async (query: string) => {
    const response = await api.get('/post/search', {
      params: { query },
    });
    return response.data;
  },
};