import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Layers, ArrowRight, BrainCircuit, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

const SUBJECTS = [
    { id: 'biology', name: 'Biology', icon: '🧬', color: 'bg-green-100 text-green-600' },
    { id: 'physics', name: 'Physics', icon: '⚡', color: 'bg-blue-100 text-blue-600' },
    { id: 'chemistry', name: 'Chemistry', icon: '🧪', color: 'bg-purple-100 text-purple-600' },
    { id: 'english', name: 'English', icon: '📚', color: 'bg-orange-100 text-orange-600' },
];

// Mock chapters for now - in real app, fetch from API based on subject
const CHAPTERS: Record<string, string[]> = {
    biology: ['Cell Structure', 'Biological Molecules', 'Enzymes', 'Bioenergetics', 'Biodiversity'],
    physics: ['Measurements', 'Vectors and Equilibrium', 'Motion and Force', 'Work and Energy'],
    chemistry: ['Stoichiometry', 'Atomic Structure', 'Theories of Covalent Bonding', 'Gases'],
    english: ['Grammar', 'Vocabulary', 'Reading Comprehension'],
};

export default function PracticeQuiz() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [selectedSubject, setSelectedSubject] = useState('');
    const [selectedChapter, setSelectedChapter] = useState('');
    const [showLoginModal, setShowLoginModal] = useState(false);

    const handleStart = () => {
        if (!user) {
            setShowLoginModal(true);
            return;
        }

        if (selectedSubject) {
            navigate('/user/quiz/practice', {
                state: {
                    subject: selectedSubject,
                    chapter: selectedChapter || undefined
                }
            });
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto space-y-8">
                <div className="text-center space-y-4">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center justify-center p-3 bg-indigo-100 rounded-2xl mb-4"
                    >
                        <BrainCircuit className="w-8 h-8 text-indigo-600" />
                    </motion.div>
                    <h1 className="text-4xl font-bold text-slate-900">Practice Zone</h1>
                    <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                        Master your subjects chapter by chapter. Select a subject and optionally a specific chapter to generate a custom practice quiz.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Subject Selection */}
                    <Card className="p-6 border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                                <BookOpen size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-slate-900">1. Choose Subject</h2>
                        </div>
                        <div className="grid grid-cols-1 gap-3">
                            {SUBJECTS.map((subject) => (
                                <button
                                    key={subject.id}
                                    onClick={() => {
                                        setSelectedSubject(subject.id);
                                        setSelectedChapter('');
                                    }}
                                    className={`flex items-center p-4 rounded-xl border-2 transition-all ${selectedSubject === subject.id
                                        ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600'
                                        : 'border-slate-100 hover:border-indigo-200 hover:bg-slate-50'
                                        }`}
                                >
                                    <span className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl mr-4 ${subject.color}`}>
                                        {subject.icon}
                                    </span>
                                    <span className="font-semibold text-slate-900">{subject.name}</span>
                                    {selectedSubject === subject.id && (
                                        <div className="ml-auto text-indigo-600">
                                            <CheckCircleIcon />
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </Card>

                    {/* Chapter Selection */}
                    <Card className={`p-6 border-slate-200 shadow-sm transition-all ${!selectedSubject ? 'opacity-50 pointer-events-none' : 'hover:shadow-md'}`}>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                                <Layers size={24} />
                            </div>
                            <h2 className="text-xl font-bold text-slate-900">2. Select Chapter</h2>
                        </div>

                        {!selectedSubject ? (
                            <div className="text-center py-12 text-slate-400">
                                <p>Please select a subject first</p>
                            </div>
                        ) : (
                            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                <button
                                    onClick={() => setSelectedChapter('')}
                                    className={`w-full flex items-center p-3 rounded-lg border transition-all ${selectedChapter === ''
                                        ? 'border-purple-600 bg-purple-50 text-purple-700 font-medium'
                                        : 'border-slate-100 hover:bg-slate-50 text-slate-600'
                                        }`}
                                >
                                    <span className="w-2 h-2 rounded-full bg-current mr-3" />
                                    All Chapters (Mixed)
                                </button>
                                {CHAPTERS[selectedSubject]?.map((chapter) => (
                                    <button
                                        key={chapter}
                                        onClick={() => setSelectedChapter(chapter)}
                                        className={`w-full flex items-center p-3 rounded-lg border transition-all ${selectedChapter === chapter
                                            ? 'border-purple-600 bg-purple-50 text-purple-700 font-medium'
                                            : 'border-slate-100 hover:bg-slate-50 text-slate-600'
                                            }`}
                                    >
                                        <span className="w-2 h-2 rounded-full bg-current mr-3" />
                                        {chapter}
                                    </button>
                                ))}
                            </div>
                        )}
                    </Card>
                </div>

                {/* Start Button */}
                <div className="flex justify-center pt-8">
                    <Button
                        size="lg"
                        onClick={handleStart}
                        disabled={!selectedSubject}
                        className={`px-12 py-6 text-lg rounded-2xl shadow-xl transition-all transform hover:scale-105 ${selectedSubject
                            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                    >
                        Start Practice Quiz
                        <ArrowRight className="ml-3 w-6 h-6" />
                    </Button>
                </div>
            </div>

            {/* Login Required Modal */}
            <AnimatePresence>
                {showLoginModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden"
                        >
                            <div className="p-6 text-center">
                                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Lock className="w-8 h-8 text-indigo-600" />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-900 mb-2">Login Required</h2>
                                <p className="text-slate-600 mb-6">
                                    You need to be logged in to start a practice quiz and track your progress.
                                </p>
                                <div className="space-y-3">
                                    <Link to="/login" className="block w-full">
                                        <Button className="w-full justify-center bg-indigo-600 hover:bg-indigo-700">
                                            Log In
                                        </Button>
                                    </Link>
                                    <Link to="/register" className="block w-full">
                                        <Button variant="outline" className="w-full justify-center">
                                            Create Account
                                        </Button>
                                    </Link>
                                    <button
                                        onClick={() => setShowLoginModal(false)}
                                        className="text-sm text-slate-500 hover:text-slate-700 mt-4"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

function CheckCircleIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
    );
}
