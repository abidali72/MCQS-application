import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import axios from 'axios';

// Define Quiz interface locally or import if available
interface Quiz {
    id: string | number;
    title: string;
    category: string | { name: string };
    difficulty: string;
    status: string;
    stats: {
        questions: number;
        plays: number;
    };
    numberQuestions?: number;
    Category?: { name: string };
}

export default function QuizManager() {
    const navigate = useNavigate();
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const [loading, setLoading] = useState(true);
    const [quizToDelete, setQuizToDelete] = useState<string | number | null>(null);

    const fetchQuizzes = async () => {
        try {
            const storedUser = localStorage.getItem('muka_user');
            const token = storedUser ? JSON.parse(storedUser).token : null;

            const res = await axios.get('http://localhost:5000/api/admin/quizzes', {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Transform data if necessary
            const transformedQuizzes = res.data.map((q: any) => ({
                id: q.id,
                title: q.title,
                category: q.Category?.name || 'General',
                difficulty: q.difficulty,
                status: q.status,
                stats: {
                    questions: q.numberQuestions || 0,
                    plays: 0 // Placeholder
                }
            }));

            setQuizzes(transformedQuizzes);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching quizzes:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const handleDeleteClick = (id: string | number) => {
        setQuizToDelete(id);
    };

    const confirmDelete = async () => {
        if (quizToDelete) {
            try {
                const storedUser = localStorage.getItem('muka_user');
                const token = storedUser ? JSON.parse(storedUser).token : null;

                await axios.delete(`http://localhost:5000/api/admin/quizzes/${quizToDelete}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                // Update local state immediately
                setQuizzes(prev => prev.filter(q => q.id !== quizToDelete));
                setQuizToDelete(null);

                // Optionally refetch to be sure
                // fetchQuizzes(); 
            } catch (error: any) {
                console.error('Failed to delete quiz:', error);
                alert(`Failed to delete quiz: ${error.response?.data?.message || error.message}`);
            }
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Quiz Management</h1>
                    <p className="text-slate-600">Create, edit, and manage your quizzes.</p>
                </div>
                <Button leftIcon={<Plus size={20} />} onClick={() => navigate('/admin/quizzes/new')}>Create New Quiz</Button>
            </div>

            <Card className="p-0 overflow-hidden">
                {/* Toolbar */}
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div className="relative max-w-sm w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                        <input
                            type="text"
                            placeholder="Search quizzes..."
                            className="w-full h-10 pl-10 pr-4 rounded-lg bg-white border border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none text-sm"
                        />
                    </div>
                    <div className="flex space-x-2">
                        <Button variant="ghost" size="sm">Filter</Button>
                        <Button variant="ghost" size="sm">Sort</Button>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 text-xs uppercase text-slate-500 font-semibold tracking-wider">
                                <th className="px-6 py-4">Quiz Title</th>
                                <th className="px-6 py-4">Category</th>
                                <th className="px-6 py-4">Questions</th>
                                <th className="px-6 py-4">Plays</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {quizzes.map((quiz) => (
                                <tr key={quiz.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-slate-900">{quiz.title}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <Badge variant="secondary">{quiz.category as string}</Badge>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600">{quiz.stats.questions}</td>
                                    <td className="px-6 py-4 text-slate-600">{quiz.stats.plays}</td>
                                    <td className="px-6 py-4">
                                        <Badge variant={quiz.status === 'published' ? 'success' : 'secondary'}>
                                            {quiz.status}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end space-x-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-slate-500 hover:text-primary-600"
                                                onClick={() => navigate(`/admin/quizzes/edit/${quiz.id}`)}
                                            >
                                                <Edit size={16} />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-slate-500 hover:text-red-600"
                                                onClick={() => handleDeleteClick(quiz.id)}
                                            >
                                                <Trash2 size={16} />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {quizzes.length === 0 && !loading && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                                        No quizzes found. Create one to get started.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Delete Confirmation Modal */}
            {quizToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full mx-4 transform transition-all scale-100">
                        <h3 className="text-lg font-bold text-slate-900 mb-2">Delete Quiz?</h3>
                        <p className="text-slate-600 mb-6">
                            Are you sure you want to delete this quiz? This action cannot be undone and all associated data will be removed.
                        </p>
                        <div className="flex justify-end space-x-3">
                            <Button variant="ghost" onClick={() => setQuizToDelete(null)}>
                                Cancel
                            </Button>
                            <Button
                                className="bg-red-600 hover:bg-red-700 text-white border-transparent shadow-red-500/30"
                                onClick={confirmDelete}
                            >
                                Delete Quiz
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
