import React, { useState, useEffect } from 'react';
import {
    Clock,
    CheckCircle2,
    XCircle,
    Search,
    Filter,
    Loader2,
    Calendar,
    Target,
    BookOpen,
    Eye,
    MessageSquare,
    Check,
    X,
    User
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import api from '@/utils/api';
import { format } from 'date-fns';

interface Submission {
    id: number;
    question: string;
    options: string[];
    correctAnswers: string[];
    explanation: string;
    subject: string;
    examType: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    createdAt: string;
    User?: {
        name: string;
    };
    category?: any;
}

const SubmissionReview: React.FC = () => {
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [statusFilter, setStatusFilter] = useState<string>('Pending');
    const [selectedSub, setSelectedSub] = useState<Submission | null>(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        fetchSubmissions();
    }, [statusFilter]);

    const fetchSubmissions = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/admin/subject-mcqs?status=${statusFilter}`);
            setSubmissions(response.data);
            setError(null);
        } catch (err: any) {
            setError('Failed to fetch pending submissions.');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (id: number, status: 'Approved' | 'Rejected') => {
        if (status === 'Rejected' && !rejectionReason) {
            alert('Please provide a reason for rejection.');
            return;
        }

        try {
            setActionLoading(true);
            await api.patch(`/admin/subject-mcqs/${id}/status`, {
                status,
                rejectionReason: status === 'Rejected' ? rejectionReason : null
            });

            setSubmissions(prev => prev.filter(s => s.id !== id));
            setSelectedSub(null);
            setRejectionReason('');
        } catch (err) {
            alert('Failed to update status.');
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">MCQ Submissions Review</h1>
                    <p className="text-slate-500 mt-1">Review and moderate community submitted questions.</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                        {['Pending', 'Approved', 'Rejected'].map((status) => (
                            <button
                                key={status}
                                onClick={() => setStatusFilter(status)}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${statusFilter === status
                                    ? 'bg-white text-primary-600 shadow-sm'
                                    : 'text-slate-500 hover:text-slate-700'
                                    }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* List View */}
                <div className="xl:col-span-2 space-y-4">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-100">
                            <Loader2 className="animate-spin text-primary-500 mb-4" size={32} />
                            <p className="text-slate-500">Fetching submissions...</p>
                        </div>
                    ) : submissions.length === 0 ? (
                        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
                            <p className="text-slate-500 font-medium">No {statusFilter.toLowerCase()} submissions found.</p>
                        </div>
                    ) : (
                        submissions.map((sub) => (
                            <div
                                key={sub.id}
                                onClick={() => setSelectedSub(sub)}
                                className={`bg-white border p-5 rounded-2xl cursor-pointer transition-all hover:shadow-md ${selectedSub?.id === sub.id ? 'border-primary-500 ring-2 ring-primary-100' : 'border-slate-100'
                                    }`}
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <span className="flex items-center gap-1.5 text-xs font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded-lg">
                                            <Target size={14} /> {sub.examType}
                                        </span>
                                        <span className="flex items-center gap-1.5 text-xs font-bold text-secondary-600 bg-secondary-50 px-2 py-1 rounded-lg">
                                            <BookOpen size={14} /> {sub.subject}
                                        </span>
                                    </div>
                                    <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                                        <Calendar size={12} /> {format(new Date(sub.createdAt), 'MMM d, HH:mm')}
                                    </span>
                                </div>
                                <h3 className="text-slate-800 font-bold line-clamp-2">{sub.question}</h3>
                                <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                                    <User size={12} />
                                    Submitted by: <span className="font-bold text-slate-700">{sub.User?.name || 'Anonymous'}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Detail View */}
                <div className="xl:col-span-1">
                    {selectedSub ? (
                        <div className="bg-white border border-slate-100 rounded-2xl p-6 sticky top-24 shadow-sm">
                            <h2 className="text-xl font-bold text-slate-900 mb-6 border-b pb-4">Submission Details</h2>

                            <div className="space-y-6">
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Question</p>
                                    <p className="text-slate-800 font-medium leading-relaxed">{selectedSub.question}</p>
                                </div>

                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Options</p>
                                    <div className="grid gap-2">
                                        {selectedSub.options?.map((opt, i) => (
                                            <div key={i} className={`p-3 rounded-xl border text-sm flex items-center justify-between ${selectedSub.correctAnswers?.includes(opt)
                                                ? 'bg-green-50 border-green-200 text-green-700 font-bold'
                                                : 'bg-slate-50 border-slate-100 text-slate-600'
                                                }`}>
                                                <span>{String.fromCharCode(65 + i)}. {opt}</span>
                                                {selectedSub.correctAnswers?.includes(opt) && <Check size={16} />}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {selectedSub.explanation && (
                                    <div>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 text-yellow-600">Explanation</p>
                                        <p className="text-sm text-slate-600 bg-yellow-50/50 p-4 rounded-xl border border-yellow-100 italic">
                                            {selectedSub.explanation}
                                        </p>
                                    </div>
                                )}

                                <div className="border-t pt-6">
                                    {selectedSub.status === 'Pending' ? (
                                        <div className="space-y-4">
                                            <div>
                                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">Rejection Reason (if rejecting)</label>
                                                <textarea
                                                    value={rejectionReason}
                                                    onChange={(e) => setRejectionReason(e.target.value)}
                                                    className="w-full p-3 bg-slate-50 border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-100 transition-all text-sm outline-none resize-none"
                                                    placeholder="Explain why the question is being rejected..."
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <Button
                                                    onClick={() => handleUpdateStatus(selectedSub.id, 'Rejected')}
                                                    disabled={actionLoading}
                                                    variant="secondary"
                                                    className="bg-red-50 text-red-600 hover:bg-red-100 border-red-200 flex items-center justify-center gap-2"
                                                >
                                                    <X size={18} /> Reject
                                                </Button>
                                                <Button
                                                    onClick={() => handleUpdateStatus(selectedSub.id, 'Approved')}
                                                    disabled={actionLoading}
                                                    className="bg-green-600 text-white hover:bg-green-700 flex items-center justify-center gap-2"
                                                >
                                                    <Check size={18} /> Approve
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className={`p-4 rounded-xl text-center font-bold flex items-center justify-center gap-2 ${selectedSub.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                            }`}>
                                            {selectedSub.status === 'Approved' ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
                                            Submission {selectedSub.status}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl h-[400px] flex flex-col items-center justify-center text-center p-8 text-slate-400">
                            <Eye size={48} className="mb-4 opacity-20" />
                            <p className="font-medium">Select a submission from the list to view details and take action.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SubmissionReview;
