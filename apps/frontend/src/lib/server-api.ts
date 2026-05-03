import axios from 'axios';

export const serverApi = axios.create({
  baseURL: process.env.BACKEND_URL ?? 'http://localhost:3000',
});
