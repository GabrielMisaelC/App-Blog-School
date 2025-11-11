import axios from 'axios';

const api = axios.create({
  baseURL: 'http://192.168.15.244:3000', // ajuste a porta se necessário
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;