import React, { useState, useEffect } from 'react';
import {
    Clock,
    CheckCircle2,
    XCircle,
    Edit,
    Trash2,
    Search,
    Filter,
    ChevronRight,
    Loader2,
    Calendar,
    Target,
    BookOpen
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import api from '@/utils/api';
import { useAuth } from '../../context/AuthContext';
import { format } from 'date-fns';

interface Submission {
    id: number;
    question: string;
    subject: string;
    examType: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    createdAt: string;
    rejectionReason?: string;
}

const MySubmissions: React.FC = () => {
    const { user } = useAuth();
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [statusFilter, setStatusFilter] = useState<string>('all');

    useEffect(() => {
        fetchSubmissions();
    }, []);

    const fetchSubmissions = async () => {
        try {
            setLoading(true);
            const response = await api.get('/submissions');
            setSubmissions(response.data);
            setError(null);
        } catch (err: any) {
            setError('Failed to fetch submissions. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this pending submission?')) return;

        try {
            await api.delete(`/submissions/${id}`);
            setSubmissions(prev => prev.filter(s => s.id !== id));
        } catch (err) {
            alert('Failed to delete submission.');
        }
    };

    const getStatusStyles = (status: string) => {
        switch (status) {
            case 'Approved':
                return 'bg-green-100 text-green-700 border-green-200';
            case 'Rejected':
                return 'bg-red-100 text-red-700 border-red-200';
            default:
                return 'bg-amber-100 text-amber-700 border-amber-200';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Approved':
                return <CheckCircle2 size={16} />;
            case 'Rejected':
                return <XCircle size={16} />;
            default:
                return <Clock size={16} />;
        }
    };

    const filteredSubmissions = submissions.filter(s => {
        if (statusFilter === 'all') return true;
        return s.status.toLowerCase() === statusFilter.toLowerCase();
    });

    return (
        <div className="max-w-6xl mx-auto py-8 px-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">My MCQ Contributions</h1>
                    <p className="text-slate-500 mt-1">Track your submitted questions and their approval status.</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="pl-10 pr-4 h-10 border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
                        >
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                    <Loader2 className="animate-spin text-primary-500 mb-4" size={40} />
                    <p className="text-slate-500 font-medium">Loading your contributions...</p>
                </div>
            ) : error ? (
                <div className="bg-red-50 border border-red-200 text-red-600 p-6 rounded-2xl flex flex-col items-center text-center">
                    <XCircle size={40} className="mb-3 opacity-50" />
                    <h3 className="text-lg font-bold mb-1">Error Loading Data</h3>
                    <p className="mb-4">{error}</p>
                    <Button onClick={fetchSubmissions} variant="secondary">Try Again</Button>
                </div>
            ) : filteredSubmissions.length === 0 ? (
                <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 flex flex-col items-center text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                        <Search size={32} className="text-slate-400" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">No contributions found</h3>
                    <p className="text-slate-500 max-w-sm mb-8">
                        {statusFilter === 'all'
                            ? "You haven't submitted any MCQs yet. Start contributing to help the community!"
                            : `No ${statusFilter} contributions matching your filter.`}
                    </p>
                    <Button onClick={() => window.location.href = '/submit-mcqs'}>Submit your first MCQ</Button>
                </div>
            ) : (
                <div className="grid gap-4">
                    {filteredSubmissions.map((sub) => (
                        <div key={sub.id} className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-primary-200 hover:shadow-lg transition-all group">
                            <div className="flex flex-col lg:flex-row gap-6">
                                <div className="flex-1">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${getStatusStyles(sub.status)}`}>
                                                {getStatusIcon(sub.status)}
                                                {sub.status}
                                            </span>
                                            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                                <Calendar size={14} />
                                                {format(new Date(sub.createdAt), 'MMM d, yyyy')}
                                            </span>
                                        </div>

                                        {sub.status === 'Pending' && (
                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleDelete(sub.id)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    <h3 className="text-lg font-bold text-slate-900 line-clamp-2 mb-4 group-hover:text-primary-600 transition-colors">
                                        {sub.question}
                                    </h3>

                                    <div className="flex flex-wrap gap-4">
                                        <div className="flex items-center gap-1.5 text-sm text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg">
                                            <Target size={14} className="text-primary-500" />
                                            <span className="font-semibold">{sub.examType}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-sm text-slate-600 bg-slate-50 px-3 py-1.5 rounded-lg">
                                            <BookOpen size={14} className="text-secondary-500" />
                                            <span className="font-semibold">{sub.subject}</span>
                                        </div>
                                    </div>

                                    {sub.status === 'Rejected' && sub.rejectionReason && (
                                        <div className="mt-4 p-4 bg-red-50 rounded-xl border border-red-100">
                                            <p className="text-xs font-bold text-red-700 uppercase mb-1">Feedback from Admin:</p>
                                            <p className="text-sm text-red-600 italic">"{sub.rejectionReason}"</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MySubmissions;
