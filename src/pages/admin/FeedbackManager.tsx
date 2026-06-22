import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTrash, FaCheck, FaStar, FaEnvelope, FaSpinner, FaFilter } from 'react-icons/fa';

interface FeedbackItem {
    id: number;
    name: string;
    email: string;
    subject: string;
    message: string;
    rating: number;
    status: 'pending' | 'resolved';
    created_at: string;
}

const FeedbackManager = () => {
    const { user } = useAuth();
    const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'pending' | 'resolved'>('all');

    useEffect(() => {
        fetchFeedback();
    }, []);

    const fetchFeedback = async () => {
        try {
            const token = user?.token;
            const response = await axios.get('http://localhost:5000/api/feedback', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setFeedback(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching feedback:', error);
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id: number, currentStatus: string) => {
        try {
            const token = user?.token;
            const newStatus = currentStatus === 'pending' ? 'resolved' : 'pending';

            await axios.put(`http://localhost:5000/api/feedback/${id}/status`,
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setFeedback(feedback.map(item =>
                item.id === id ? { ...item, status: newStatus } : item
            ));
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status');
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this feedback?')) return;

        try {
            const token = user?.token;
            await axios.delete(`http://localhost:5000/api/feedback/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setFeedback(feedback.filter(item => item.id !== id));
        } catch (error) {
            console.error('Error deleting feedback:', error);
            alert('Failed to delete feedback');
        }
    };

    const filteredFeedback = feedback.filter(item => {
        if (filter === 'all') return true;
        return item.status === filter;
    });

    const getStarRating = (rating: number) => {
        return (
            <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                    <FaStar key={i} className={i < rating ? 'fill-current' : 'text-gray-200'} size={14} />
                ))}
            </div>
        );
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Feedback Manager</h1>
                    <p className="text-gray-500 text-sm mt-1">Manage user submissions and improve your platform</p>
                </div>

                <div className="flex items-center gap-3 mt-4 md:mt-0">
                    <FaFilter className="text-gray-400" />
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value as any)}
                        className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5 outline-none"
                    >
                        <option value="all">All Feedback</option>
                        <option value="pending">Pending</option>
                        <option value="resolved">Resolved</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <FaSpinner className="animate-spin text-4xl text-indigo-600" />
                </div>
            ) : filteredFeedback.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                    <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                        <FaEnvelope size={24} />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No feedback found</h3>
                    <p className="text-gray-500">Wait for users to share their thoughts!</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50/50">
                                <tr>
                                    <th className="px-6 py-4 font-semibold">User Details</th>
                                    <th className="px-6 py-4 font-semibold">Message</th>
                                    <th className="px-6 py-4 font-semibold text-center">Rating</th>
                                    <th className="px-6 py-4 font-semibold text-center">Status</th>
                                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                <AnimatePresence>
                                    {filteredFeedback.map((item) => (
                                        <motion.tr
                                            key={item.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="bg-white hover:bg-gray-50/50 transition-colors group"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="font-semibold text-gray-900">{item.name || 'Anonymous'}</div>
                                                <div className="text-gray-400 text-xs mt-0.5">{item.email || 'No email provided'}</div>
                                                <div className="text-xs text-gray-400 mt-1">{new Date(item.created_at).toLocaleDateString()}</div>
                                            </td>
                                            <td className="px-6 py-4 max-w-md">
                                                <div className="font-medium text-gray-800 mb-1">{item.subject}</div>
                                                <p className="text-gray-600 line-clamp-2 group-hover:line-clamp-none transition-all duration-200">{item.message}</p>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="flex justify-center">
                                                    {getStarRating(item.rating)}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1.5 ${item.status === 'resolved'
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-yellow-100 text-yellow-700'
                                                    }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${item.status === 'resolved' ? 'bg-green-500' : 'bg-yellow-500'}`} />
                                                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right space-x-2">
                                                <button
                                                    onClick={() => handleStatusUpdate(item.id, item.status)}
                                                    className={`p-2 rounded-lg transition-colors ${item.status === 'pending'
                                                        ? 'text-green-600 hover:bg-green-50'
                                                        : 'text-yellow-600 hover:bg-yellow-50'
                                                        }`}
                                                    title={item.status === 'pending' ? 'Mark as Resolved' : 'Mark as Pending'}
                                                >
                                                    <FaCheck size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(item.id)}
                                                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Delete Feedback"
                                                >
                                                    <FaTrash size={16} />
                                                </button>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FeedbackManager;
