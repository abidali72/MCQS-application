import React, { useState } from 'react';
import { validatePassword } from '../../utils/validation';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle, Key } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { GoogleLogin } from '@react-oauth/google';
import axios from 'axios';

import { useAuth } from '../../context/AuthContext';

interface LoginProps {
    isAdminLogin?: boolean;
}

export default function Login({ isAdminLogin = false }: LoginProps) {
    const navigate = useNavigate();
    const { login, error: authError } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [secretCode, setSecretCode] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [tapCount, setTapCount] = useState(0);

    const [validationError, setValidationError] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setValidationError('');

        const passwordError = validatePassword(password);
        if (passwordError) {
            setValidationError(passwordError);
            return;
        }

        setIsSubmitting(true);
        try {
            await login(email, password, isAdminLogin ? secretCode : undefined);
            if (isAdminLogin) {
                navigate('/admin/dashboard');
            } else {
                navigate('/user/dashboard');
            }
        } catch (err) {
            // Error is handled by AuthContext
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse: any) => {
        setIsSubmitting(true);
        try {
            const { credential } = credentialResponse;
            const res = await axios.post('http://localhost:5000/api/auth/google', { idToken: credential });

            // Login with the token received from backend
            if (res.data.token) {
                // We need to manually set the user in context or use the login function if it supports token
                // Since context login takes email/password, we might need to manually set local storage and reload/refetch
                // OR better, we use the returned data to set the auth state.
                // For now, let's assume we can just save token and redirect, but the Context might not update.
                // Ideally AuthContext should expose a method to set user data directly.
                // Let's try to just save to localStorage and reload for now, or use a context method if available.
                // But wait, the `login` function in AuthContext probably does an API call.
                // Let's check AuthContext. If not, we'll just do manual local storage.

                localStorage.setItem('token', res.data.token);
                localStorage.setItem('userInfo', JSON.stringify(res.data));

                // Force window reload to update context (simple fix) or use a context method if we had one
                window.location.href = '/user/dashboard';
            }
        } catch (err) {
            console.error('Google Login Error:', err);
            setValidationError('Google login failed. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
            {/* Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-50 to-secondary-50 -z-20" />
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}
                className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-primary-200/30 blur-3xl -z-10"
            />
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse", delay: 0.5 }}
                className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-secondary-200/30 blur-3xl -z-10"
            />

            <div className="w-full max-w-md p-4 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-center mb-8"
                >
                    <div
                        className="inline-flex h-12 w-12 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 items-center justify-center text-white font-bold text-2xl mb-4 shadow-lg shadow-primary-500/30 cursor-pointer select-none"
                        onClick={() => {
                            if (isAdminLogin) return;
                            setTapCount(prev => {
                                const newCount = prev + 1;
                                if (newCount >= 5) {
                                    navigate('/admin-login');
                                    return 0;
                                }
                                return newCount;
                            });
                        }}
                    >
                        M
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                        {isAdminLogin ? 'Admin Access' : 'Welcome Back'}
                    </h1>
                    <p className="text-slate-600 dark:text-slate-400">
                        {isAdminLogin ? 'Enter admin credentials to continue' : 'Enter your credentials to access your account'}
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                >
                    <Card className="p-8 backdrop-blur-xl bg-white/60 dark:bg-slate-900/60 border-white/40 dark:border-slate-700/40 shadow-2xl transition-colors duration-300">
                        <form onSubmit={handleLogin} className="space-y-6">
                            {(authError || validationError) && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium flex items-center gap-2 border border-red-100"
                                >
                                    <AlertCircle size={16} />
                                    {authError || validationError}
                                </motion.div>
                            )}

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 ml-1">
                                    {isAdminLogin ? 'Username or Email' : 'Email Address'}
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                                    <input
                                        type={isAdminLogin ? "text" : "email"}
                                        placeholder={isAdminLogin ? "admin123" : "you@example.com"}
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-800 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between items-center ml-1">
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                                    {!isAdminLogin && (
                                        <a href="#" className="text-xs font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300">Forgot password?</a>
                                    )}
                                </div>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                                    <input
                                        type="password"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-800 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none"
                                    />
                                </div>
                            </div>

                            {isAdminLogin && (
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 ml-1">Secret Code</label>
                                    <div className="relative">
                                        <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                                        <input
                                            type="password"
                                            placeholder="•••••"
                                            value={secretCode}
                                            onChange={(e) => setSecretCode(e.target.value)}
                                            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-800 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none"
                                        />
                                    </div>
                                </div>
                            )}

                            <Button
                                type="submit"
                                className="w-full h-11 text-base shadow-xl shadow-primary-500/20"
                                rightIcon={!isSubmitting ? <ArrowRight size={18} /> : undefined}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Signing In...' : 'Sign In'}
                            </Button>

                            {!isAdminLogin && (
                                <>
                                    <div className="relative my-4">
                                        <div className="absolute inset-0 flex items-center">
                                            <div className="w-full border-t border-slate-200 dark:border-slate-700"></div>
                                        </div>
                                        <div className="relative flex justify-center text-sm">
                                            <span className="px-2 bg-white dark:bg-slate-900 text-slate-500">Or continue with</span>
                                        </div>
                                    </div>

                                    <div className="flex justify-center">
                                        <GoogleLogin
                                            onSuccess={handleGoogleSuccess}
                                            onError={() => {
                                                console.log('Login Failed');
                                                setValidationError('Google login failed.');
                                            }}
                                            useOneTap
                                        />
                                    </div>
                                </>
                            )}
                        </form>

                        {!isAdminLogin && (
                            <div className="mt-6 text-center">
                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                    Don't have an account?{' '}
                                    <Link to="/register" className="font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 transition-colors">
                                        Create account
                                    </Link>
                                </p>
                            </div>
                        )}
                    </Card>
                </motion.div>
            </div>
        </div>
    );
}
