import axios from 'axios';

const api = axios.create({
    baseURL: '/api', // Relative path works because we are served from the same origin
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const sendOtp = async (phoneNumber: string) => {
    const res = await api.post('/identity/send-otp', { phoneNumber });
    return res.data;
};

export const verifyOtp = async (phoneNumber: string, code: string) => {
    const res = await api.post('/identity/verify-otp', { phoneNumber, code });
    return res.data;
};


export const getListings = async (q?: string, lat?: number, lng?: number) => {
    const params: any = {};
    if (q) params.q = q;
    if (lat) params.lat = lat;
    if (lng) params.lng = lng;

    const res = await api.get('/match/search', { params });
    return res.data;
};

export const createListing = async (data: any) => {
    const res = await api.post('/listings', data);
    return res.data;
};

export const contactListing = async (listingId: string) => {
    const res = await api.post('/interactions/contact', { listingId });
    return res.data;
};

export const getAdminStats = async () => {
    const res = await api.get('/admin/stats');
    return res.data;
};

export const getAdminUsers = async () => {
    const res = await api.get('/admin/users');
    return res.data;
};

export const verifyUser = async (id: string) => {
    const res = await api.patch(`/admin/users/${id}/verify`);
    return res.data;
};

// --- Bot Interaction ---
export const sendMessage = async (text: string) => {
    // Determine userId from token or storage. For MVP/Demo, using a fixed mock ID if not present
    // But ideally the token handles it.
    // The backend expects endpoint: /interactions/message (POST) body: { text }
    const res = await api.post('/interactions/message', { text });
    return res.data;
};

// --- Payments ---
export const createEscrow = async (payeeId: string, amount: number, interactionId?: string) => {
    const res = await api.post('/payments/escrow', { payeeId, amount, interactionId });
    return res.data;
};

export const logout = () => {

    localStorage.removeItem('token');
};

export default api;
