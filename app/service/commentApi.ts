import api from './api';

export interface CreateCommentDto {
  content: string;
  published: boolean;
  postid: number;
  personid: number;
}

export const commentApi = {
  create: async (data: CreateCommentDto) => {
    const response = await api.post('/comment', data);
    return response.data;
  },

  findAllByPostId: async (postId: number) => {
    const response = await api.get(`/comment/all/${postId}`);
    return response.data;
  },

  findOne: async (id: number) => {
    const response = await api.get(`/comment/${id}`);
    return response.data;
  },

  update: async (id: number, data: Partial<CreateCommentDto>) => {
    const response = await api.patch(`/comment/${id}`, data);
    return response.data;
  },

  remove: async (id: number) => {
    const response = await api.delete(`/comment/${id}`);
    return response.data;
  },
};