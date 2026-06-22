import { useState, useEffect } from 'react';
import {
    Search, Filter, Plus, Upload, CheckCircle, XCircle, Trash2,
    MoreVertical, ChevronDown, BookOpen, AlertCircle, FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { mcqMenuData } from '../../data/mcqMenuData';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';

interface MCQ {
    id: number;
    question: string;
    options: string[];
    correctAnswers: string[];
    status: 'Pending' | 'Approved' | 'Rejected';
    subject: string;
    parentCategory: string;
    explanation?: string;
}

export default function AdminSubjectMcqs() {
    const { user } = useAuth();
    const [selectedSubject, setSelectedSubject] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [mcqs, setMcqs] = useState<MCQ[]>([]);
    const [loading, setLoading] = useState(false);
    const [view, setView] = useState<'list' | 'upload'>('list');
    const [isBulk, setIsBulk] = useState(false);
    const [bulkText, setBulkText] = useState('');

    const [singleMcq, setSingleMcq] = useState({
        question: '',
        options: ['', '', '', ''],
        correctIndex: 0,
        explanation: ''
    });

    // Stats
    const stats = {
        pending: mcqs.filter(m => m.status === 'Pending').length,
        approved: mcqs.filter(m => m.status === 'Approved').length,
        rejected: mcqs.filter(m => m.status === 'Rejected').length
    };

    useEffect(() => {
        if (selectedSubject) {
            fetchMCQs();
        } else {
            setMcqs([]);
        }
    }, [selectedSubject]);

    const fetchMCQs = async () => {
        setLoading(true);
        try {
            const token = user?.token;
            const res = await axios.get(`http://localhost:5000/api/admin/subject-mcqs?subject=${encodeURIComponent(selectedSubject)}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMcqs(res.data);
        } catch (error) {
            console.error('Error fetching MCQs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id: number, status: string) => {
        try {
            const token = user?.token;
            await axios.patch(`http://localhost:5000/api/admin/subject-mcqs/${id}/status`, { status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMcqs(prev => prev.map(m => m.id === id ? { ...m, status: status as any } : m));
            Swal.fire({
                icon: 'success',
                title: 'Status Updated',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000
            });
        } catch (error) {
            Swal.fire('Error', 'Failed to update status', 'error');
        }
    };

    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                const token = user?.token;
                await axios.delete(`http://localhost:5000/api/admin/mcqs/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setMcqs(prev => prev.filter(m => m.id !== id));
                Swal.fire('Deleted!', 'MCQ has been deleted.', 'success');
            } catch (error) {
                Swal.fire('Error', 'Failed to delete MCQ', 'error');
            }
        }
    };

    const handleSingleUpload = async () => {
        if (!singleMcq.question.trim() || singleMcq.options.some(o => !o.trim())) {
            Swal.fire('Validation Error', 'Please fill all options and the question.', 'warning');
            return;
        }

        try {
            const token = user?.token;
            const payload = {
                subject: selectedSubject,
                parentCategory: selectedCategory,
                questions: [{
                    question: singleMcq.question,
                    options: singleMcq.options,
                    correctOption: singleMcq.options[singleMcq.correctIndex],
                    explanation: singleMcq.explanation
                }]
            };

            await axios.post('http://localhost:5000/api/admin/subject-mcqs/bulk', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            Swal.fire('Success', 'MCQ uploaded successfully', 'success');
            setSingleMcq({
                question: '',
                options: ['', '', '', ''],
                correctIndex: 0,
                explanation: ''
            });
            setView('list');
            fetchMCQs();
        } catch (error: any) {
            Swal.fire('Error', error.response?.data?.message || 'Failed to upload MCQ', 'error');
        }
    };

    const handleBulkUpload = async () => {
        if (!bulkText.trim()) return;

        try {
            const lines = bulkText.split('\n').filter(l => l.trim().includes('|'));
            if (lines.length === 0) {
                Swal.fire('Format Error', 'No valid lines found. Use pipe (|) as separator.', 'warning');
                return;
            }

            const questions = lines.map((line, idx) => {
                const parts = line.split('|').map(p => p.trim());
                if (parts.length < 6) {
                    throw new Error(`Line ${idx + 1} is invalid. Expected at least 6 parts (Question|Opt1|Opt2|Opt3|Opt4|CorrectIndex).`);
                }
                const correctIdx = parseInt(parts[5]);
                if (isNaN(correctIdx) || correctIdx < 0 || correctIdx > 3) {
                    throw new Error(`Line ${idx + 1} has invalid CorrectIndex: ${parts[5]}. Must be 0-3.`);
                }
                return {
                    question: parts[0],
                    options: [parts[1], parts[2], parts[3], parts[4]],
                    correctOption: parts[1 + correctIdx],
                    explanation: parts[6] || ''
                };
            });

            const token = user?.token;
            await axios.post('http://localhost:5000/api/admin/subject-mcqs/bulk', {
                subject: selectedSubject,
                parentCategory: selectedCategory,
                questions
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            Swal.fire('Success', `Uploaded ${questions.length} MCQs`, 'success');
            setBulkText('');
            setView('list');
            fetchMCQs();
        } catch (error: any) {
            Swal.fire('Error', error.message || 'Failed to bulk upload MCQs', 'error');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Subject-Wise MCQs</h1>
                    <p className="text-slate-500">Select a subject to manage and upload MCQs</p>
                </div>

                <div className="flex gap-2">
                    <Button
                        variant={view === 'list' ? 'primary' : 'secondary'}
                        onClick={() => setView('list')}
                        className="flex items-center gap-2"
                    >
                        <FileText size={18} />
                        View List
                    </Button>
                    <Button
                        variant={view === 'upload' ? 'primary' : 'secondary'}
                        onClick={() => setView('upload')}
                        disabled={!selectedSubject}
                        className="flex items-center gap-2"
                    >
                        <Plus size={18} />
                        Add MCQs
                    </Button>
                </div>
            </div>

            <Card className="p-4 border-primary-100 bg-primary-50/30">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-500 uppercase">1. Select Category & Subject</label>
                        <select
                            className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                            value={selectedSubject}
                            onChange={(e) => {
                                const val = e.target.value;
                                setSelectedSubject(val);
                                // Find corresponding parent category
                                for (const sec of mcqMenuData) {
                                    if (sec.items.find(i => i.name === val)) {
                                        setSelectedCategory(sec.title);
                                        break;
                                    }
                                }
                            }}
                        >
                            <option value="">Choose a subject...</option>
                            {mcqMenuData.map(section => (
                                <optgroup key={section.title} label={section.title}>
                                    {section.items.map(item => (
                                        <option key={item.name} value={item.name}>{item.name}</option>
                                    ))}
                                </optgroup>
                            ))}
                        </select>
                    </div>

                    {selectedSubject && (
                        <div className="grid grid-cols-3 gap-2">
                            <div className="bg-white p-3 rounded-xl border border-slate-100 text-center">
                                <p className="text-xs text-slate-500 font-medium">Pending</p>
                                <p className="text-xl font-bold text-yellow-600">{stats.pending}</p>
                            </div>
                            <div className="bg-white p-3 rounded-xl border border-slate-100 text-center">
                                <p className="text-xs text-slate-500 font-medium">Approved</p>
                                <p className="text-xl font-bold text-green-600">{stats.approved}</p>
                            </div>
                            <div className="bg-white p-3 rounded-xl border border-slate-100 text-center">
                                <p className="text-xs text-slate-500 font-medium">Total</p>
                                <p className="text-xl font-bold text-primary-600">{mcqs.length}</p>
                            </div>
                        </div>
                    )}
                </div>
            </Card>

            <AnimatePresence mode="wait">
                {view === 'list' ? (
                    <motion.div
                        key="list"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                    >
                        {!selectedSubject ? (
                            <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200">
                                <BookOpen size={48} className="mx-auto text-slate-300 mb-4" />
                                <h3 className="text-lg font-medium text-slate-900">No Subject Selected</h3>
                                <p className="text-slate-500">Please select a subject from the dropdown to see its MCQs.</p>
                            </div>
                        ) : loading ? (
                            <div className="text-center py-20">
                                <div className="inline-block w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        ) : mcqs.length === 0 ? (
                            <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
                                <AlertCircle size={48} className="mx-auto text-slate-300 mb-4" />
                                <h3 className="text-lg font-medium text-slate-900">No MCQs Found</h3>
                                <p className="text-slate-500">There are no MCQs uploaded for "{selectedSubject}" yet.</p>
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200">
                                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-1/2">Question</th>
                                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {mcqs.map((mcq) => (
                                            <tr key={mcq.id} className="hover:bg-slate-50/50 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <p className="text-sm text-slate-900 line-clamp-2 font-medium">{mcq.question}</p>
                                                    <div className="flex gap-2 mt-1">
                                                        <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">Ans: {mcq.correctAnswers[0]}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Badge className={
                                                        mcq.status === 'Approved' ? 'bg-green-100 text-green-700' :
                                                            mcq.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                                                'bg-yellow-100 text-yellow-700'
                                                    }>
                                                        {mcq.status}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        {mcq.status !== 'Approved' && (
                                                            <button
                                                                onClick={() => handleStatusUpdate(mcq.id, 'Approved')}
                                                                className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                                                title="Approve"
                                                            >
                                                                <CheckCircle size={18} />
                                                            </button>
                                                        )}
                                                        {mcq.status !== 'Rejected' && (
                                                            <button
                                                                onClick={() => handleStatusUpdate(mcq.id, 'Rejected')}
                                                                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                                title="Reject"
                                                            >
                                                                <XCircle size={18} />
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => handleDelete(mcq.id)}
                                                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                            title="Delete"
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </motion.div>
                ) : (
                    <motion.div
                        key="upload"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="max-w-4xl mx-auto"
                    >
                        <Card className="p-8 space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">Upload to {selectedSubject}</h3>
                                    <p className="text-sm text-slate-500">Selected Category: {selectedCategory}</p>
                                </div>
                                <div className="flex bg-slate-100 p-1 rounded-xl">
                                    <button
                                        className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${!isBulk ? 'bg-white shadow-sm text-primary-600' : 'text-slate-500 hover:text-slate-700'}`}
                                        onClick={() => setIsBulk(false)}
                                    >
                                        Single
                                    </button>
                                    <button
                                        className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${isBulk ? 'bg-white shadow-sm text-primary-600' : 'text-slate-500 hover:text-slate-700'}`}
                                        onClick={() => setIsBulk(true)}
                                    >
                                        Bulk Paste
                                    </button>
                                </div>
                            </div>

                            {isBulk ? (
                                <div className="space-y-4">
                                    <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-700">
                                        <strong>Format:</strong> Question | Opt 1 | Opt 2 | Opt 3 | Opt 4 | CorrectIndex(0-3) | Explanation (Optional)<br />
                                        <em>Example: What is 2+2? | 3 | 4 | 5 | 6 | 1 | Basic math</em>
                                    </div>
                                    <textarea
                                        className="w-full h-80 px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none transition-all font-mono text-sm"
                                        placeholder="Paste your MCQs here, one per line..."
                                        value={bulkText}
                                        onChange={(e) => setBulkText(e.target.value)}
                                    />
                                    <Button className="w-full h-12 text-lg font-bold shadow-lg shadow-primary-200" onClick={handleBulkUpload}>
                                        <Upload className="mr-2" size={20} />
                                        Process & Upload Bulk MCQs
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div className="space-y-4">
                                        <div className="space-y-1">
                                            <label className="text-sm font-medium text-slate-700">Question</label>
                                            <textarea
                                                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none min-h-[100px]"
                                                value={singleMcq.question}
                                                onChange={(e) => setSingleMcq({ ...singleMcq, question: e.target.value })}
                                            />
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {singleMcq.options.map((opt, idx) => (
                                                <div key={idx} className="space-y-1">
                                                    <div className="flex items-center justify-between">
                                                        <label className="text-sm font-medium text-slate-700">Option {idx + 1}</label>
                                                        <label className="flex items-center gap-1.5 cursor-pointer">
                                                            <input
                                                                type="radio"
                                                                name="correct"
                                                                checked={singleMcq.correctIndex === idx}
                                                                onChange={() => setSingleMcq({ ...singleMcq, correctIndex: idx })}
                                                                className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                                                            />
                                                            <span className="text-xs text-slate-500">Correct</span>
                                                        </label>
                                                    </div>
                                                    <input
                                                        className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none"
                                                        value={opt}
                                                        onChange={(e) => {
                                                            const newOpts = [...singleMcq.options];
                                                            newOpts[idx] = e.target.value;
                                                            setSingleMcq({ ...singleMcq, options: newOpts });
                                                        }}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-sm font-medium text-slate-700">Explanation (Optional)</label>
                                            <textarea
                                                className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none"
                                                value={singleMcq.explanation}
                                                onChange={(e) => setSingleMcq({ ...singleMcq, explanation: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <Button className="w-full h-12 text-lg font-bold" onClick={handleSingleUpload}>
                                        <Upload className="mr-2" size={20} />
                                        Upload Single MCQ
                                    </Button>
                                </div>
                            )}
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
