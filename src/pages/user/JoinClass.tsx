import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { BookOpen, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';

const JoinClass = () => {
    const [classCode, setClassCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleJoinClass = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);
        setLoading(true);

        try {
            if (!user?.token) {
                throw new Error('You must be logged in to join a class');
            }
            const token = user.token;
            const response = await fetch('http://localhost:5000/api/classes/join', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ code: classCode }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to join class');
            }

            setSuccess(`Successfully joined class: ${data.class.name}`);
            setClassCode('');
            // Redirect immediately to the quiz page
            setTimeout(() => {
                navigate('/user/class-quiz', { state: { classCode: classCode } });
            }, 1000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="bg-gradient-to-r from-primary-600 to-secondary-600 p-6 text-center">
                    <div className="mx-auto h-16 w-16 bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
                        <BookOpen className="h-8 w-8 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-white mb-2">Join a Class</h1>
                    <p className="text-primary-100">Enter the code provided by your teacher</p>
                </div>

                <div className="p-8">
                    <form onSubmit={handleJoinClass} className="space-y-6">
                        <div>
                            <label htmlFor="classCode" className="block text-sm font-medium text-slate-700 mb-2">
                                Class Code
                            </label>
                            <input
                                type="text"
                                id="classCode"
                                value={classCode}
                                onChange={(e) => setClassCode(e.target.value)}
                                placeholder="e.g. MATH101-2024"
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all text-lg tracking-wide placeholder:text-slate-400"
                                required
                            />
                        </div>

                        {error && (
                            <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                                <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                                <p className="text-sm text-red-600">{error}</p>
                            </div>
                        )}

                        {success && (
                            <div className="p-4 bg-green-50 border border-green-100 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                                <CheckCircle className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                                <p className="text-sm text-green-600">{success}</p>
                            </div>
                        )}

                        <Button
                            type="submit"
                            className="w-full py-3 text-lg font-medium shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 transition-all"
                            disabled={loading || !classCode.trim()}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Joining...
                                </span>
                            ) : (
                                <span className="flex items-center justify-center gap-2">
                                    Join Class
                                    <ArrowRight className="h-5 w-5" />
                                </span>
                            )}
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <button
                            onClick={() => navigate(-1)}
                            className="text-sm text-slate-500 hover:text-slate-700 font-medium transition-colors"
                        >
                            Cancel and go back
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JoinClass;
