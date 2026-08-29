import api from './axiosClient';

export const registerUser = (payload) => api.post('/register', payload).then((r) => r.data);

export const loginUser = (payload) => api.post('/login', payload).then((r) => r.data);

export const googleLogin = (idToken) => api.post('/google', { idToken }).then((r) => r.data);

export const verifyEmail = (token) => api.get(`/verify-email/${token}`).then((r) => r.data);

export const forgotPassword = (email) => api.post('/forgot-password', { email }).then((r) => r.data);

export const resetPassword = (token, password) =>
  api.post(`/reset-password/${token}`, { password }).then((r) => r.data);

export const refreshToken = () => api.post('/refresh-token').then((r) => r.data);

export const getCurrentUser = () => api.get('/me').then((r) => r.data);

export const logout = () => api.post('/logout').then((r) => r.data);

export const logoutAll = () => api.post('/logout-all').then((r) => r.data);
