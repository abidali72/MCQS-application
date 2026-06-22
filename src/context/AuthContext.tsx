import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
    id: string;
    name: string;
    email: string;
    role: 'user' | 'admin';
    avatarUrl?: string;
    phone?: string;
    location?: string;
    joinedAt?: string;
    token?: string;
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string, secretCode?: string) => Promise<void>;
    register: (name: string, email: string, phone: string, password: string) => Promise<void>;
    updateProfile: (data: Partial<User>) => Promise<void>;
    logout: () => void;
    error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const checkAuth = () => {
            const storedUser = localStorage.getItem('muka_user');
            if (storedUser) {
                try {
                    setUser(JSON.parse(storedUser));
                } catch (e) {
                    localStorage.removeItem('muka_user');
                }
            }
            setIsLoading(false);
        };
        checkAuth();
    }, []);

    const login = async (email: string, password: string, secretCode?: string) => {
        setError(null);
        try {
            const response = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, secretCode }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            // Map backend response to User interface
            const userData: User = {
                id: data._id,
                name: data.name,
                email: data.email,
                role: data.role,
                token: data.token,
                avatarUrl: `https://ui-avatars.com/api/?name=${data.name}&background=random`,
            };

            setUser(userData);
            localStorage.setItem('muka_user', JSON.stringify(userData));

            // Explicitly save adminToken for admin panel components that specifically look for it
            if (data.role === 'admin' && data.token) {
                localStorage.setItem('adminToken', data.token);
            }
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const register = async (name: string, email: string, phone: string, password: string) => {
        setError(null);
        try {
            const response = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, phone, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || data.errors?.[0]?.msg || 'Registration failed');
            }

            const userData: User = {
                id: data._id,
                name: data.name,
                email: data.email,
                role: data.role,
                token: data.token,
                phone: phone,
                avatarUrl: `https://ui-avatars.com/api/?name=${data.name}&background=random`,
                joinedAt: new Date().toISOString(), // Default for new registration
            };

            setUser(userData);
            localStorage.setItem('muka_user', JSON.stringify(userData));
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const updateProfile = async (data: Partial<User>) => {
        setError(null);
        try {
            // In a real app, we would make an API call here
            // const response = await fetch('http://localhost:5000/api/user/profile', {
            //     method: 'PUT',
            //     headers: { 
            //         'Content-Type': 'application/json',
            //         'Authorization': `Bearer ${user?.token}`
            //     },
            //     body: JSON.stringify(data),
            // });

            // For now, we'll just update the local state to simulate it
            // since we might not have the full backend endpoint ready or want to keep it simple

            if (user) {
                const updatedUser = { ...user, ...data };
                setUser(updatedUser);
                localStorage.setItem('muka_user', JSON.stringify(updatedUser));
            }
        } catch (err: any) {
            setError(err.message);
            throw err;
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('muka_user');
        localStorage.removeItem('token');
        localStorage.removeItem('adminToken');
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, register, updateProfile, logout, error }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
