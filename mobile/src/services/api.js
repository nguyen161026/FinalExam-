import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_URL } from '../config';
const api = axios.create({ baseURL: API_URL, timeout: 12000, headers: { 'Content-Type': 'application/json' } });
api.interceptors.request.use(async config => {
  const token = await SecureStore.getItemAsync('daycare_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export async function login(email,password) {
  const {data}=await api.post('/auth/login',{email,password});
  await SecureStore.setItemAsync('daycare_token',data.token);
  return data.user;
}
export async function logout(){ await SecureStore.deleteItemAsync('daycare_token'); }
export async function getSavedToken(){ return SecureStore.getItemAsync('daycare_token'); }
export default api;
