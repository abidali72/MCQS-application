import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FaBookOpen, FaHeadphones, FaPenNib, FaCommentDots, FaPlay, FaPause, FaSpinner } from 'react-icons/fa';

interface IELTSQuestion {
    id: number;
    title: string;
    content: string;
    type: 'Reading' | 'Listening' | 'Writing' | 'Speaking';
    audio_url?: string;
    sample_answer?: string; // Hidden usually, but included in type definition
    difficulty: 'Easy' | 'Medium' | 'Hard';
    status: 'draft' | 'published';
}

const IELTSPractice: React.FC = () => {
    const [questions, setQuestions] = useState<IELTSQuestion[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'Reading' | 'Listening' | 'Writing' | 'Speaking'>('Reading');
    const [playingAudio, setPlayingAudio] = useState<number | null>(null);
    const [selectedQuestion, setSelectedQuestion] = useState<IELTSQuestion | null>(null);

    useEffect(() => {
        fetchQuestions();
        // Simple polling for real-time updates as requested "Appear instantly"
        // In a real prod app, use Socket.io or React Query
        const interval = setInterval(fetchQuestions, 3000);
        return () => clearInterval(interval);
    }, []);

    const fetchQuestions = async () => {
        try {
            // Fetching all published questions (logic in backend/controller usually handles filtering or we filter here)
            const response = await axios.get('http://localhost:5000/api/ielts/questions');
            // Ensure we only show published ones just in case
            const published = response.data.filter((q: IELTSQuestion) => q.status === 'published');
            setQuestions(published);
            if (loading) setLoading(false);
        } catch (error) {
            console.error('Error fetching questions:', error);
            setLoading(false);
        }
    };

    const filteredQuestions = questions.filter(q => q.type === activeTab);

    // Audio player helper
    const toggleAudio = (id: number, url: string) => {
        const audioId = `audio-${id}`;
        const audioEl = document.getElementById(audioId) as HTMLAudioElement;

        if (playingAudio === id) {
            audioEl?.pause();
            setPlayingAudio(null);
        } else {
            // Stop others
            if (playingAudio !== null) {
                const prevAudio = document.getElementById(`audio-${playingAudio}`) as HTMLAudioElement;
                prevAudio?.pause();
            }
            audioEl?.play();
            setPlayingAudio(id);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-indigo-900 mb-4 tracking-tight">
                        IELTS Practice Hub
                    </h1>
                    <p className="text-lg text-indigo-700 max-w-2xl mx-auto">
                        Sharpen your skills with our real-time updated practice materials.
                    </p>
                </div>

                {/* Tabs */}
                <div className="flex flex-wrap justify-center gap-4 mb-12">
                    {['Reading', 'Listening', 'Writing', 'Speaking'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab as any)}
                            className={`
                                relative px-8 py-3 rounded-full font-bold text-lg transition-all transform hover:-translate-y-1 shadow-md
                                ${activeTab === tab
                                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-indigo-300/50'
                                    : 'bg-white text-gray-600 hover:bg-gray-50'
                                }
                            `}
                        >
                            <div className="flex items-center gap-2">
                                {tab === 'Reading' && <FaBookOpen />}
                                {tab === 'Listening' && <FaHeadphones />}
                                {tab === 'Writing' && <FaPenNib />}
                                {tab === 'Speaking' && <FaCommentDots />}
                                {tab}
                            </div>
                            {activeTab === tab && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute inset-0 rounded-full border-2 border-white opacity-20"
                                />
                            )}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <FaSpinner className="animate-spin text-4xl text-indigo-600" />
                    </div>
                ) : (
                    <AnimatePresence mode='wait'>
                        <motion.div
                            key={activeTab}
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            exit={{ opacity: 0, y: -20 }}
                            className="grid gap-6 md:grid-cols-2 lg:grid-cols-1"
                        >
                            {filteredQuestions.length === 0 ? (
                                <div className="text-center py-16 bg-white/50 backdrop-blur-sm rounded-2xl border border-white/50">
                                    <p className="text-xl text-gray-500">No {activeTab} questions available at the moment.</p>
                                    <p className="text-gray-400 mt-2">Check back soon!</p>
                                </div>
                            ) : (
                                filteredQuestions.map((q) => (
                                    <motion.div
                                        key={q.id}
                                        variants={itemVariants}
                                        className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 group"
                                    >
                                        <div className={`h-2 w-full ${q.difficulty === 'Easy' ? 'bg-green-400' :
                                            q.difficulty === 'Medium' ? 'bg-yellow-400' :
                                                'bg-red-400'
                                            }`} />

                                        <div className="p-8">
                                            <div className="flex justify-between items-start mb-6">
                                                <div className="flex items-center gap-3">
                                                    <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full ${q.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                                                        q.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                                            'bg-red-100 text-red-700'
                                                        }`}>
                                                        {q.difficulty}
                                                    </span>
                                                    <span className="text-xs text-gray-400 font-mono">
                                                        #{q.id.toString().padStart(4, '0')}
                                                    </span>
                                                </div>
                                            </div>

                                            <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-indigo-600 transition-colors">
                                                {q.title}
                                            </h3>

                                            <div className="prose prose-indigo max-w-none text-gray-600 mb-6 bg-gray-50 p-6 rounded-lg border border-gray-100">
                                                {q.content.split('\n').map((line, i) => (
                                                    <p key={i} className="mb-2">{line}</p>
                                                ))}
                                            </div>

                                            {q.type === 'Listening' && q.audio_url && (
                                                <div className="flex items-center gap-4 bg-indigo-50 p-4 rounded-xl mb-4">
                                                    <button
                                                        onClick={() => toggleAudio(q.id, q.audio_url!)}
                                                        className="w-12 h-12 flex items-center justify-center rounded-full bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-lg"
                                                    >
                                                        {playingAudio === q.id ? <FaPause /> : <FaPlay className="ml-1" />}
                                                    </button>
                                                    <div className="flex-1">
                                                        <div className="text-sm font-medium text-indigo-900">Audio Track</div>
                                                        <div className="text-xs text-indigo-600">Listen carefully to the recording</div>
                                                    </div>
                                                    <audio
                                                        id={`audio-${q.id}`}
                                                        src={`http://localhost:5000${q.audio_url}`} // Assuming backend serves locally
                                                        onEnded={() => setPlayingAudio(null)}
                                                        className="hidden"
                                                    />
                                                </div>
                                            )}

                                            <div className="pt-4 border-t border-gray-100 flex justify-end">
                                                <button
                                                    onClick={() => setSelectedQuestion(q)}
                                                    className="text-indigo-600 font-semibold hover:text-indigo-800 transition-colors flex items-center gap-2"
                                                >
                                                    Start Practice &rarr;
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </motion.div>
                    </AnimatePresence>
                )}
            </div>

            {/* Practice Modal */}
            <AnimatePresence>
                {selectedQuestion && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                        onClick={() => setSelectedQuestion(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto overflow-x-hidden relative flex flex-col"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="p-8 border-b border-gray-100 bg-gray-50/50 sticky top-0 z-10 backdrop-blur-md">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full mb-2 inline-block ${selectedQuestion.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                                            selectedQuestion.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-red-100 text-red-700'
                                            }`}>
                                            {selectedQuestion.difficulty}
                                        </span>
                                        <h2 className="text-3xl font-bold text-gray-900">{selectedQuestion.title}</h2>
                                    </div>
                                    <button
                                        onClick={() => setSelectedQuestion(null)}
                                        className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-full"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            </div>

                            <div className="p-8 space-y-8">
                                {/* Audio Player if Listening */}
                                {selectedQuestion.type === 'Listening' && selectedQuestion.audio_url && (
                                    <div className="bg-indigo-900 text-white p-6 rounded-2xl shadow-lg flex items-center gap-6">
                                        <button
                                            onClick={() => toggleAudio(selectedQuestion.id, selectedQuestion.audio_url!)}
                                            className="w-16 h-16 flex-shrink-0 flex items-center justify-center rounded-full bg-white text-indigo-900 hover:bg-indigo-100 transition-colors shadow-inner"
                                        >
                                            {playingAudio === selectedQuestion.id ? <FaPause size={24} /> : <FaPlay size={24} className="ml-1" />}
                                        </button>
                                        <div>
                                            <h4 className="text-lg font-semibold mb-1">Audio Track</h4>
                                            <p className="text-indigo-200 text-sm">Listen to the recording carefully before answering.</p>
                                        </div>
                                    </div>
                                )}

                                {/* Question Content */}
                                <div className="prose prose-lg prose-indigo max-w-none text-gray-600 bg-slate-50 p-6 rounded-xl border border-slate-100">
                                    {selectedQuestion.content.split('\n').map((line, i) => (
                                        <p key={i} className="mb-2">{line}</p>
                                    ))}
                                </div>

                                {/* Answer Section */}
                                <div className="border-t border-gray-100 pt-8">
                                    <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                        <FaPenNib className="text-indigo-600" />
                                        Your Answer
                                    </h3>
                                    <textarea
                                        rows={8}
                                        className="w-full p-4 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all resize-none font-medium text-gray-700 bg-white"
                                        placeholder="Type your answer here..."
                                    />

                                    {/* Sample Answer Toggle */}
                                    <div className="mt-6">
                                        <details className="group bg-indigo-50 rounded-xl overflow-hidden border border-indigo-100 transition-all duration-300 open:shadow-md">
                                            <summary className="flex items-center justify-between p-4 cursor-pointer font-semibold text-indigo-900 hover:bg-indigo-100/50 transition-colors select-none">
                                                <span>View Sample Answer</span>
                                                <span className="transition-transform group-open:rotate-180">
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                                    </svg>
                                                </span>
                                            </summary>
                                            <div className="p-4 pt-0 text-indigo-800 border-t border-indigo-100/50 bg-white/50">
                                                {selectedQuestion.sample_answer ? (
                                                    <p className="whitespace-pre-wrap">{selectedQuestion.sample_answer}</p>
                                                ) : (
                                                    <p className="italic text-indigo-400">No sample answer available.</p>
                                                )}
                                            </div>
                                        </details>
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 rounded-b-2xl">
                                <button
                                    onClick={() => setSelectedQuestion(null)}
                                    className="px-6 py-2.5 rounded-xl font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                                >
                                    Close
                                </button>
                                <button
                                    onClick={() => {
                                        // Placeholder for saving or checking logic
                                        const btn = document.activeElement as HTMLButtonElement;
                                        if (btn) {
                                            btn.innerText = "Saved!";
                                            setTimeout(() => btn.innerText = "Save Answer", 2000);
                                        }
                                    }}
                                    className="px-6 py-2.5 rounded-xl font-medium bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all active:scale-95"
                                >
                                    Save Answer
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default IELTSPractice;
