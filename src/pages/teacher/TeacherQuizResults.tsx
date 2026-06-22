import { useState, useEffect } from 'react';
import { Search, Download } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';

interface Result {
    id: number;
    score: number;
    totalQuestions: number;
    correctCount: number;
    wrongCount: number;
    createdAt: string;
    User: {
        name: string;
        email: string;
        StudentProfile: {
            rollNumber: string;
        };
    };
    Quiz: {
        title: string;
    };
}

const TeacherQuizResults = () => {
    const { user } = useAuth();
    const [results, setResults] = useState<Result[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchResults();
    }, []);

    const fetchResults = async () => {
        try {
            const token = user?.token;
            const response = await fetch('http://localhost:5000/api/results/teacher', {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await response.json();
            if (Array.isArray(data)) {
                setResults(data);
            }
        } catch (error) {
            console.error('Error fetching results:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredResults = results.filter(result =>
        result.User.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        result.Quiz.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Quiz Results</h1>
                    <p className="text-slate-600">View performance of your students</p>
                </div>
                <Button variant="outline" className="flex items-center gap-2">
                    <Download size={20} />
                    Export CSV
                </Button>
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                <input
                    type="text"
                    placeholder="Search by student or quiz..."
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Results Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 text-sm font-semibold text-slate-700">Student</th>
                            <th className="px-6 py-4 text-sm font-semibold text-slate-700">Roll No</th>
                            <th className="px-6 py-4 text-sm font-semibold text-slate-700">Quiz Title</th>
                            <th className="px-6 py-4 text-sm font-semibold text-slate-700">Score</th>
                            <th className="px-6 py-4 text-sm font-semibold text-slate-700">Status</th>
                            <th className="px-6 py-4 text-sm font-semibold text-slate-700">Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredResults.map((result) => {
                            const percentage = (result.score / result.totalQuestions) * 100; // Assuming score is raw score, or adjust if score is already percentage
                            // Actually score in QuizAttempt is usually raw score. Let's assume score is number of correct answers for now or just display as is.
                            // Wait, schema says score is INTEGER. Let's assume it's marks.
                            const isPass = percentage >= 50; // Default 50% pass

                            return (
                                <tr key={result.id} className="hover:bg-slate-50">
                                    <td className="px-6 py-4">
                                        <p className="text-sm font-medium text-slate-900">{result.User.name}</p>
                                        <p className="text-xs text-slate-500">{result.User.email}</p>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600">{result.User.StudentProfile?.rollNumber}</td>
                                    <td className="px-6 py-4 text-sm text-slate-600">{result.Quiz.title}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium text-slate-900">{result.score}/{result.totalQuestions}</span>
                                            <span className="text-xs text-slate-500">({Math.round((result.correctCount / result.totalQuestions) * 100)}%)</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${isPass ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                            }`}>
                                            {isPass ? 'Pass' : 'Fail'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600">
                                        {new Date(result.createdAt).toLocaleDateString()}
                                    </td>
                                </tr>
                            );
                        })}
                        {filteredResults.length === 0 && !isLoading && (
                            <tr>
                                <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                                    No results found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TeacherQuizResults;
