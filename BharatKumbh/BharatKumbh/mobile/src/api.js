import axios from 'axios';
import { API_URL } from './config';

const api = axios.create({ baseURL: API_URL, timeout: 20000 });
export const setToken = (t) => { api.defaults.headers.common.Authorization = t ? `Bearer ${t}` : undefined; };
export const errMsg = (e) => e?.response?.data?.message || (e?.message === 'Network Error' ? 'Cannot reach server. Check API_URL in src/config.js and that the backend is running.' : e?.message) || 'Something went wrong';
export default api;
