import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: BASE_URL,
    headers: { 'Content-Type': 'application/json' },
    timeout: 15000,
});

// ── Request interceptor: attach JWT ──────────────────────────────────────────
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) config.headers.Authorization = `Bearer ${token}`;
        return config;
    },
    (error) => Promise.reject(error)
);

// ── Response interceptor: handle 401 globally ───────────────────────────────
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid — force logout
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// ── Auth API ─────────────────────────────────────────────────────────────────
export const authAPI = {
    login: (email, password) => api.post('/auth/login', { email, password }),
    register: (name, email, password, role) => api.post('/auth/register', { name, email, password, role }),
    getMe: () => api.get('/auth/me'),
};

// ── User / Settings API ──────────────────────────────────────────────────────
export const userAPI = {
    getAlerts: () => api.get('/alerts'),
    markAlertsRead: () => api.put('/alerts/read'),
    getSettings: () => api.get('/settings'),
    updateSettings: (data) => api.put('/settings', data),
    // Admin User management
    getUsers: () => api.get('/users'),
    createUser: (data) => api.post('/users', data),
    updateUserRole: (id, role) => api.put(`/users/${id}/role`, { role }),
    deleteUser: (id) => api.delete(`/users/${id}`),
};

// ── Scanner / OSINT API ──────────────────────────────────────────────────────
export const scannerAPI = {
    startScan: (target) => api.post('/scan', { target }),
    getScanStatus: (id) => api.get(`/scan/${id}/status`),
    getScanResults: (id) => api.get(`/scan/results/${id}`),
    getRecentScans: () => api.get('/scan/recent'),
    getThreatIntel: (domain) => api.get(`/threats/${domain}`),
    getReportUrl: (id, format) => `${BASE_URL}/scan/${id}/report/${format}`,
    getOsint: (domain) => api.get(`/osint/${domain}`),
    getLiveOsint: (domain) => api.get(`/osint/live/${domain}`),
    getDevices: () => api.get('/devices'),
    runDeviceScan: () => api.post('/devices/scan'),
    getWhois: (target) => api.get(`/scan/whois/${target}`),
    getDNS: (target) => api.get(`/scan/dns/${target}`),
    getSubdomains: (target) => api.get(`/scan/subdomains/${target}`),
    getPorts: (target) => api.get(`/scan/ports/${target}`),
    getTech: (target) => api.get(`/scan/technologies/${target}`),
    performPortScan: (target) => api.post('/scan/portscan', { target }),
};

// ── Dashboard API ────────────────────────────────────────────────────────────
export const dashboardAPI = {
    getStats: () => api.get('/dashboard/stats'),
    getSystemHealth: () => api.get('/dashboard/health').catch(() => ({ data: { status: 'unknown' } })),
};

// ── Phishing API ─────────────────────────────────────────────────────────────
export const phishingAPI = {
    checkUrl: (url) => api.post('/phishing/check-url', { url }),
    checkEmail: (email) => api.post('/phishing/check-email', { email }),
    getRecentDetections: () => api.get('/phishing/recent'),
};

// ── Cybercrime / Reporting API ───────────────────────────────────────────────
export const cybercrimeAPI = {
    reportIncident: (data) => api.post('/cybercrime/report', data),
    getReports: () => api.get('/cybercrime/reports'),
};

// ── Threat Map API ───────────────────────────────────────────────────────────
export const threatMapAPI = {
    getThreats: () => api.get('/threat-map'),
};

export default api;
