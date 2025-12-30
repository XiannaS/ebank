import axios from 'axios';

const API_URL = 'http://localhost:8090/api';

const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Intercepteur pour ajouter le token JWT
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) config.headers['Authorization'] = 'Bearer ' + token;
        return config;
    },
    (error) => Promise.reject(error)
);

export const authService = {
    login: async (creds: any) => (await api.post('/auth/login', creds)).data,
    register: async (creds: any) => (await api.post('/auth/register', creds)).data,
    changePassword: async (data: any) => (await api.post('/auth/change-password', data)).data,
};

export const clientService = {
    getByEmail: async (email: string) => (await api.get(`/clients/email/${email}`)).data,
    create: async (data: any) => (await api.post('/clients', data)).data,
    getAll: async () => (await api.get('/clients')).data,
};

export const accountService = {
    create: async (data: any) => (await api.post('/accounts', data)).data,

    getByClientId: async (id: number) => (await api.get(`/accounts/client/${id}`)).data,

    // 👇 AJOUT CRUCIAL 1 : Récupérer tous les comptes (Pour l'Agent Dashboard)
    getAll: async () => (await api.get('/accounts')).data,

    // 👇 AJOUT CRUCIAL 2 : Changer le statut (Bloquer/Activer/Clôturer)
    // Le backend attend: PUT /api/accounts/{id}/status?status={VALEUR}
    updateStatus: async (id: number, status: string) =>
        (await api.put(`/accounts/${id}/status`, {}, { params: { status } })).data,

    // Optionnel : Récupérer par RIB
    getByRib: async (rib: string) => (await api.get(`/accounts/rib/${rib}`)).data,
};

export const operationService = {
    transfer: async (data: any) => (await api.post('/operations/transfer', data)).data,

    getByAccountId: async (accountId: number, page: number = 0, size: number = 5) => {
        return (await api.get(`/operations/account/${accountId}`, {
            params: { page, size }
        })).data;
    }
};

export default api;