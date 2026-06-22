import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Key, ArrowRight, Loader } from 'lucide-react';
import axios from 'axios';

export const QuizCodeEntry = () => {
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!code.trim() || code.length < 6) {
            setError('Please enter a valid 6-character code');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Validate code by fetching quiz preview
            // Note: We use the public/student endpoint we created
            await axios.get(`http://localhost:5000/api/students/quiz/code/${code}`);

            // If successful, navigate to the quiz player with code mode
            navigate(`/user/quiz/start/code-${code}`);
        } catch (err: any) {
            console.error('Error validating code:', err);
            setError(err.response?.data?.message || 'Invalid access code. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
            <div className="flex items-start space-x-4">
                <div className="p-3 bg-indigo-100 rounded-xl text-indigo-600 hidden md:block">
                    <Key size={24} />
                </div>
                <div className="flex-1">
                    <h3 className="text-xl font-bold text-slate-900 mb-2">
                        Have a Class Code?
                    </h3>
                    <p className="text-slate-600 mb-6">
                        Enter the unique 6-character code provided by your teacher to join a private quiz session.
                    </p>

                    <form onSubmit={handleSubmit} className="relative">
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={code}
                                onChange={(e) => {
                                    setCode(e.target.value.toUpperCase());
                                    setError('');
                                }}
                                placeholder="ENTER CODE (e.g. AF329X)"
                                className={`flex-1 px-4 py-3 rounded-xl border ${error ? 'border-red-300 focus:ring-red-200' : 'border-slate-200 focus:ring-indigo-200'
                                    } focus:outline-none focus:ring-4 transition-all font-mono text-lg uppercase placeholder:normal-case`}
                                maxLength={6}
                            />
                            <button
                                type="submit"
                                disabled={loading || code.length < 6}
                                className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                            >
                                {loading ? (
                                    <Loader size={20} className="animate-spin" />
                                ) : (
                                    <>
                                        <span>Join</span>
                                        <ArrowRight size={20} />
                                    </>
                                )}
                            </button>
                        </div>
                        {error && (
                            <motion.p
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="absolute -bottom-6 left-0 text-sm text-red-500 font-medium"
                            >
                                {error}
                            </motion.p>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
};
