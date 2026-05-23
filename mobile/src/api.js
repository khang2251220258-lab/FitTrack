const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000';
async function request(path, init) {
    const response = await fetch(`${API_URL}${path}`, {
        headers: {
            'Content-Type': 'application/json',
            ...(init?.headers ?? {}),
        },
        ...init,
    });
    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(error.message || 'Request failed');
    }
    return response.json();
}
export const api = {
    register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    me: (token) => request('/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
    }),
    health: (token) => request('/auth/health', {
        headers: { Authorization: `Bearer ${token}` },
    }),
    updateMe: (token, body) => request('/auth/me', {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
    }),
    addWater: (token, amount) => request('/auth/water', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ amount }),
    }),
    goals: (token) => request('/auth/goals', {
        headers: { Authorization: `Bearer ${token}` },
    }),
    createGoal: (token, body) => request('/auth/goals', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
    }),
};
