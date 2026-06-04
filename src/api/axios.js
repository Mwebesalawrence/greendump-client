import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const API = axios.create({
  baseURL,
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (!err.response) {
      err.message = `Cannot reach the API at ${baseURL}. Check VITE_API_URL and redeploy the client.`;
    }

    return Promise.reject(err);
  }
);

export default API;
