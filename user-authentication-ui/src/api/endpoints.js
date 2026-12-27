import api from './axios'

export const login = (username, password) => api.post('/auth/login', {username, password});
export const signup = (data) => api.post('/auth/signup', data);
export const getMe = () => api.get('/auth/me');
export const getPosts = (page = 0, size = 10) => api.get('/posts', {params: {page, size}});
export const getPost = (id) => api.get(`/post/${id}`);
export const createPost = (data) => api.post('/posts', data);
export const updatePost = (id, data) => api.put(`/posts/${id}`, data);
export const deletePost = (id) => api.delete(`/posts/${id}`);
export const searchPosts = (title, page = 0, size = 10) => api.get('/posts/search', {params: {title, page, size}});
export const getPostsByAuthor = (authorId) =>  api.get(`/posts/author/${authorId}`);
export const getUsers = (page = 0, size = 10) => api.get('/users', {params: {page, size}});
export const getUser = (id) => api.get(`/users/${id}`);
export const updateUser = (id, data) => api.put(`/users/${id}`, data);