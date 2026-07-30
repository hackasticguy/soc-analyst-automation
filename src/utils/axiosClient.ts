import axios from 'axios';

export const axiosClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sentinel_access_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`[AXIOS REQ] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => {
    console.log(
      `[AXIOS RES] ${response.config.method?.toUpperCase()} ${response.config.url} - Status: ${response.status}`,
      response.data
    );
    return response;
  },
  async (error) => {
    console.error(
      `[AXIOS ERR] ${error.config?.method?.toUpperCase()} ${error.config?.url} - Status: ${error.response?.status}`,
      {
        url: error.config?.url,
        status: error.response?.status,
        body: error.response?.data,
        message: error.message,
      }
    );
    if (error.response?.status === 401) {
      localStorage.removeItem('sentinel_access_token');
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
