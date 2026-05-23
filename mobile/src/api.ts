export type AuthPayload = {
    token: string
    user: {
        id: string
        name: string
        email: string
        height: number
        weight: number
        targetWeight: number
        age: number
        gender: 'male' | 'female'
    }
}

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${API_URL}${path}`, {
        headers: {
            'Content-Type': 'application/json',
            ...(init?.headers ?? {}),
        },
        ...init,
    })

    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Request failed' }))
        throw new Error(error.message || 'Request failed')
    }

    return response.json() as Promise<T>
}

export const api = {
    register: (body: {
        name: string
        email: string
        password: string
        height: number
        weight: number
        targetWeight: number
        age: number
        gender: 'male' | 'female'
    }) => request<AuthPayload>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: (body: { email: string; password: string }) => request<AuthPayload>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    me: (token: string) => request<{ user: AuthPayload['user'] }>('/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
    }),
    health: (token: string) => request('/auth/health', {
        headers: { Authorization: `Bearer ${token}` },
    }),
    updateMe: (
        token: string,
        body: Partial<Pick<AuthPayload['user'], 'name' | 'height' | 'weight' | 'targetWeight' | 'age' | 'gender'>>,
    ) => request<{ user: AuthPayload['user'] }>('/auth/me', {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
    }),
    addWater: (token: string, amount: number) => request('/auth/water', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ amount }),
    }),
    goals: (token: string) => request<{ goals: Array<{ id: string; title: string; target: string; current: number; max: number; unit: string; completed: boolean }> }>('/auth/goals', {
        headers: { Authorization: `Bearer ${token}` },
    }),
    createGoal: (
        token: string,
        body: { title: string; target: string; current: number; max: number; unit: string },
    ) => request('/auth/goals', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
    }),
}
