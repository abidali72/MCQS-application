import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlus, FaEdit, FaTrash, FaVolumeUp, FaChalkboardTeacher, FaBookOpen, FaPenNib, FaHeadphones, FaCommentDots } from 'react-icons/fa';
import Swal from 'sweetalert2';

interface IELTSQuestion {
    id: number;
    title: string;
    content: string;
    type: 'Reading' | 'Listening' | 'Writing' | 'Speaking';
    audio_url?: string;
    sample_answer?: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    status: 'draft' | 'published';
}

const IELTSManager: React.FC = () => {
    const { user } = useAuth();
    const [questions, setQuestions] = useState<IELTSQuestion[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);

    // Form State
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [type, setType] = useState<'Reading' | 'Listening' | 'Writing' | 'Speaking'>('Reading');
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [sampleAnswer, setSampleAnswer] = useState('');
    const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
    const [status, setStatus] = useState<'draft' | 'published'>('published');

    useEffect(() => {
        fetchQuestions();
    }, []);

    const fetchQuestions = async () => {
        try {
            const token = user?.token;
            const response = await axios.get('http://localhost:5000/api/ielts/questions', {
                headers: { Authorization: `Bearer ${token}` } // Assuming endpoint might be protected or public but we send token anyway
            });
            setQuestions(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching questions:', error);
            setLoading(false);
        }
    };

    const resetForm = () => {
        setTitle('');
        setContent('');
        setType('Reading');
        setAudioFile(null);
        setSampleAnswer('');
        setDifficulty('Medium');
        setStatus('published');
        setEditingId(null);
        setShowForm(false);
    };

    const handleEdit = (question: IELTSQuestion) => {
        setTitle(question.title);
        setContent(question.content);
        setType(question.type);
        setSampleAnswer(question.sample_answer || '');
        setDifficulty(question.difficulty);
        setStatus(question.status);
        setEditingId(question.id);
        setShowForm(true);
        // Audio file reset as we can't set file input value programmatically
        setAudioFile(null);
    };

    const handleDelete = async (id: number) => {

        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                const token = user?.token;
                await axios.delete(`http://localhost:5000/api/ielts/questions/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setQuestions(questions.filter(q => q.id !== id));
                Swal.fire('Deleted!', 'Question has been deleted.', 'success');
            } catch (error) {
                console.error('Error deleting question:', error);
                Swal.fire('Error!', 'Failed to delete question.', 'error');
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('title', title);
        formData.append('content', content);
        formData.append('type', type);
        formData.append('sample_answer', sampleAnswer);
        formData.append('difficulty', difficulty);
        formData.append('status', status);
        if (audioFile) {
            formData.append('audio', audioFile);
        }

        try {
            const token = user?.token;
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            };

            if (editingId) {
                const res = await axios.put(`http://localhost:5000/api/ielts/questions/${editingId}`, formData, config);
                setQuestions(questions.map(q => q.id === editingId ? res.data : q));
                Swal.fire('Updated!', 'Question updated successfully.', 'success');
            } else {
                const res = await axios.post('http://localhost:5000/api/ielts/questions', formData, config);
                setQuestions([res.data, ...questions]);
                Swal.fire('Success!', 'Question added successfully.', 'success');
            }
            resetForm();
            resetForm();
        } catch (error: any) {
            console.error('Error saving question:', error);
            const message = error.response?.data?.message || 'Failed to save question.';
            const detail = error.response?.data?.error || '';
            Swal.fire('Error!', `${message}\n${detail}`, 'error');
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'Reading': return <FaBookOpen className="text-blue-500" />;
            case 'Listening': return <FaHeadphones className="text-purple-500" />;
            case 'Writing': return <FaPenNib className="text-yellow-500" />;
            case 'Speaking': return <FaCommentDots className="text-green-500" />;
            default: return <FaChalkboardTeacher />;
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                        <FaChalkboardTeacher /> IELTS Manager
                    </h1>
                    <button
                        onClick={() => { resetForm(); setShowForm(true); }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg shadow-lg flex items-center gap-2 transition-all"
                    >
                        <FaPlus /> Add Question
                    </button>
                </div>

                <AnimatePresence>
                    {showForm && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="bg-white rounded-xl shadow-xl p-6 mb-8 overflow-hidden"
                        >
                            <h2 className="text-xl font-semibold mb-4 text-gray-700">
                                {editingId ? 'Edit Question' : 'Add New Question'}
                            </h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                        <input
                                            type="text"
                                            value={title}
                                            onChange={e => setTitle(e.target.value)}
                                            required
                                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                            placeholder="e.g., Reading Test 1"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                        <select
                                            value={type}
                                            onChange={(e: any) => setType(e.target.value)}
                                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        >
                                            <option value="Reading">Reading</option>
                                            <option value="Listening">Listening</option>
                                            <option value="Writing">Writing</option>
                                            <option value="Speaking">Speaking</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Content / Question Text</label>
                                    <textarea
                                        value={content}
                                        onChange={e => setContent(e.target.value)}
                                        required
                                        rows={5}
                                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        placeholder="Enter question passage or prompt..."
                                    />
                                </div>

                                {type === 'Listening' && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Audio File {editingId && '(Leave empty to keep existing)'}
                                        </label>
                                        <input
                                            type="file"
                                            accept="audio/*"
                                            onChange={e => setAudioFile(e.target.files ? e.target.files[0] : null)}
                                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        />
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Sample Answer (Hidden from users)</label>
                                    <textarea
                                        value={sampleAnswer}
                                        onChange={e => setSampleAnswer(e.target.value)}
                                        rows={3}
                                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        placeholder="Model answer for admin reference..."
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
                                        <select
                                            value={difficulty}
                                            onChange={(e: any) => setDifficulty(e.target.value)}
                                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        >
                                            <option value="Easy">Easy</option>
                                            <option value="Medium">Medium</option>
                                            <option value="Hard">Hard</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                        <select
                                            value={status}
                                            onChange={(e: any) => setStatus(e.target.value)}
                                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        >
                                            <option value="published">Published</option>
                                            <option value="draft">Draft</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowForm(false)}
                                        className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
                                    >
                                        {editingId ? 'Update Question' : 'Publish Question'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>

                {loading ? (
                    <div className="text-center py-20 text-gray-500">Loading questions...</div>
                ) : (
                    <div className="grid gap-6">
                        {questions.map((q) => (
                            <motion.div
                                key={q.id}
                                layout
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow border border-gray-100"
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="p-2 bg-gray-100 rounded-lg">
                                                {getTypeIcon(q.type)}
                                            </span>
                                            <h3 className="text-lg font-semibold text-gray-800">{q.title}</h3>
                                            <span className={`px-2 py-0.5 text-xs rounded-full ${q.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                                                q.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                                    'bg-red-100 text-red-700'
                                                }`}>
                                                {q.difficulty}
                                            </span>
                                            {q.status === 'draft' && (
                                                <span className="px-2 py-0.5 text-xs rounded-full bg-gray-200 text-gray-600">Draft</span>
                                            )}
                                        </div>
                                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{q.content}</p>
                                        {q.audio_url && (
                                            <div className="flex items-center gap-2 text-sm text-indigo-600 mb-2">
                                                <FaVolumeUp />
                                                <span>Audio file attached</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex gap-2 ml-4">
                                        <button
                                            onClick={() => handleEdit(q)}
                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            title="Edit"
                                        >
                                            <FaEdit />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(q.id)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Delete"
                                        >
                                            <FaTrash />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}

                        {questions.length === 0 && !loading && (
                            <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
                                <p className="text-gray-500 mb-3">No IELTS questions found.</p>
                                <button
                                    onClick={() => { resetForm(); setShowForm(true); }}
                                    className="text-indigo-600 font-medium hover:underline"
                                >
                                    Add your first question
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default IELTSManager;
