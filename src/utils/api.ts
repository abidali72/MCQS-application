import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
});

// Add a request interceptor to include the auth token
api.interceptors.request.use(
    (config) => {
        const storedUser = localStorage.getItem('muka_user');
        if (storedUser) {
            try {
                const userData = JSON.parse(storedUser);
                if (userData && userData.token) {
                    config.headers.Authorization = `Bearer ${userData.token}`;
                }
            } catch (e) {
                console.error('Error parsing user data from localStorage', e);
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export { api };
export default api;
