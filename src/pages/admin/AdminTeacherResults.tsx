import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Download, FileText, User, ChevronDown, Edit2, X, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface Teacher {
    id: number;
    name: string;
    email: string;
    subject: string;
}

interface Result {
    id: number;
    studentId: string;
    studentName: string;
    studentRollNumber: string;
    obtainedMarks: number;
    totalMarks: number;
    testId: number;
    TeacherTest: {
        title: string;
        subject: string;
        testDate: string;
    };
    createdAt: string;
}

const AdminTeacherResults = () => {
    const { user } = useAuth();
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
    const [results, setResults] = useState<Result[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingResult, setEditingResult] = useState<Result | null>(null);
    const [editFormData, setEditFormData] = useState({
        obtainedMarks: 0,
        totalMarks: 0
    });

    // Active Quizzes State
    const [activeQuizzes, setActiveQuizzes] = useState<any[]>([]);
    // State for Online Quiz Results
    const [onlineResults, setOnlineResults] = useState<any[]>([]);

    useEffect(() => {
        fetchTeachers();
        fetchActiveQuizzes();
    }, []);

    useEffect(() => {
        if (selectedTeacherId) {
            fetchTeacherResults(selectedTeacherId);
            fetchOnlineQuizResults(selectedTeacherId);
        } else {
            setResults([]);
            setOnlineResults([]);
        }
    }, [selectedTeacherId]);

    const fetchActiveQuizzes = async () => {
        try {
            const token = user?.token;
            const response = await fetch('http://localhost:5000/api/teachers/all-quizzes', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();
            if (Array.isArray(data)) {
                setActiveQuizzes(data);
            }
        } catch (error) {
            console.error('Error fetching active quizzes:', error);
        }
    };

    const fetchOnlineQuizResults = async (teacherId: string) => {
        try {
            const token = user?.token;
            const response = await fetch(`http://localhost:5000/api/teachers/${teacherId}/quiz-results`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();
            if (Array.isArray(data)) {
                setOnlineResults(data);
            }
        } catch (error) {
            console.error('Error fetching online results:', error);
        }
    };

    const fetchTeachers = async () => {
        try {
            const token = user?.token;
            if (!token) {
                console.error('No admin token found');
                return;
            }

            const response = await fetch('http://localhost:5000/api/teachers', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch teachers');
            }

            const data = await response.json();
            if (Array.isArray(data)) {
                setTeachers(data);
            } else {
                console.error('Expected array of teachers, got:', data);
                setTeachers([]);
            }
        } catch (error) {
            console.error('Error fetching teachers:', error);
            setTeachers([]);
        }
    };

    const fetchTeacherResults = async (teacherId: string) => {
        setLoading(true);
        try {
            const token = user?.token;
            if (!token) {
                throw new Error('No admin token found');
            }

            const response = await fetch(`http://localhost:5000/api/teachers/${teacherId}/results/admin`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || 'Failed to fetch results');
            }

            const data = await response.json();
            if (Array.isArray(data)) {
                setResults(data);
            } else {
                console.error('Expected array of results, got:', data);
                setResults([]);
            }
        } catch (error) {
            console.error('Error fetching results:', error);
            setResults([]);
        } finally {
            setLoading(false);
        }
    };

    const openEditModal = (result: Result) => {
        setEditingResult(result);
        setEditFormData({
            obtainedMarks: result.obtainedMarks,
            totalMarks: result.totalMarks
        });
        setShowEditModal(true);
    };

    const handleUpdateResult = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingResult) return;

        try {
            const token = user?.token;
            const response = await fetch(`http://localhost:5000/api/teachers/results/${editingResult.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(editFormData)
            });

            if (!response.ok) {
                throw new Error('Failed to update result');
            }

            // Refresh results
            await fetchTeacherResults(selectedTeacherId);
            setShowEditModal(false);
            setEditingResult(null);
        } catch (error) {
            console.error('Error updating result:', error);
            alert('Failed to update result');
        }
    };

    const filteredResults = results.filter(result =>
        (result.studentName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (result.studentRollNumber?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (result.TeacherTest?.title?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );

    // State for Upload Quiz Modal
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [uploadData, setUploadData] = useState({
        classCode: '',
        questionsText: ''
    });

    const handleUploadQuiz = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            let questions = [];
            try {
                questions = JSON.parse(uploadData.questionsText);
            } catch (err) {
                alert('Invalid JSON format. Please paste a valid JSON array of questions.');
                return;
            }

            if (!Array.isArray(questions)) {
                alert('Must be an array of questions.');
                return;
            }

            const token = user?.token;
            const response = await fetch('http://localhost:5000/api/teachers/create-quiz', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    classCode: uploadData.classCode,
                    questions
                })
            });

            if (response.ok) {
                alert('Quiz uploaded successfully for class ' + uploadData.classCode);
                setShowUploadModal(false);
                setUploadData({ classCode: '', questionsText: '' });
                fetchActiveQuizzes(); // Refresh list
            } else {
                const data = await response.json();
                alert('Failed: ' + data.message);
            }
        } catch (error) {
            console.error('Upload error:', error);
            alert('Error connecting to server');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Teacher Quiz Management</h1>
                <button
                    onClick={() => setShowUploadModal(true)}
                    className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                    <FileText size={20} />
                    <span>Upload Quiz</span>
                </button>
            </div>

            {/* Active Quizzes Panel */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Uploaded Class Quizzes</h2>
                {activeQuizzes.length === 0 ? (
                    <p className="text-gray-500">No quizzes uploaded yet.</p>
                ) : (
                    <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                        {activeQuizzes.map((quiz) => (
                            <div key={quiz.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-indigo-600">{quiz.classCode}</h3>
                                    <span className="bg-indigo-50 text-indigo-700 text-xs px-2 py-1 rounded-full">
                                        {quiz.questionCount} Qs
                                    </span>
                                </div>
                                <p className="text-sm text-gray-500 mb-2">Students can access via code: <strong>{quiz.classCode}</strong></p>
                                <p className="text-xs text-gray-400">Created: {new Date(quiz.createdAt).toLocaleDateString()}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Teacher Selector */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="mb-4">
                    <h2 className="text-lg font-semibold text-gray-800">Student Results</h2>
                    <p className="text-sm text-gray-500">View performance by teacher/class</p>
                </div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Teacher</label>
                <div className="relative">
                    <select
                        value={selectedTeacherId}
                        onChange={(e) => setSelectedTeacherId(e.target.value)}
                        className="w-full md:w-1/3 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent appearance-none"
                    >
                        <option value="">-- Select a Teacher --</option>
                        {teachers.map(teacher => (
                            <option key={teacher.id} value={teacher.id}>
                                {teacher.name} ({teacher.subject})
                            </option>
                        ))}
                    </select>
                    <ChevronDown className="absolute left-[30%] top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
                </div>
            </div>

            {selectedTeacherId && (
                <div className="space-y-8">
                    {/* Online Quiz Results Section */}
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <FileText size={20} className="text-green-600" />
                            Online Quiz Results
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-green-50 border-b border-green-100">
                                    <tr>
                                        <th className="px-6 py-3 font-semibold text-gray-700">Student</th>
                                        <th className="px-6 py-3 font-semibold text-gray-700">Class Code</th>
                                        <th className="px-6 py-3 font-semibold text-gray-700">Score</th>
                                        <th className="px-6 py-3 font-semibold text-gray-700">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {onlineResults.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                                                No online attempts found for this teacher.
                                            </td>
                                        </tr>
                                    ) : (
                                        onlineResults.map((res: any) => (
                                            <tr key={res.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <User size={16} className="text-gray-400" />
                                                        <span className="font-medium text-gray-800">{res.student?.name || 'Unknown'}</span>
                                                    </div>
                                                    <span className="text-xs text-gray-500 ml-6">{res.student?.email}</span>
                                                </td>
                                                <td className="px-6 py-3">
                                                    <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded font-mono text-sm">
                                                        {res.classCode}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-3">
                                                    <span className="font-bold text-indigo-600 text-lg">{res.score}</span>
                                                </td>
                                                <td className="px-6 py-3 text-sm text-gray-500">
                                                    {new Date(res.createdAt).toLocaleString()}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Manual Results Section (Existing) */}
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Edit2 size={20} className="text-blue-600" />
                            Manual / Uploaded Results
                        </h3>
                        <div className="relative mb-4">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search manual results..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            />
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold text-gray-600">Student</th>
                                        <th className="px-6 py-4 font-semibold text-gray-600">Roll No</th>
                                        <th className="px-6 py-4 font-semibold text-gray-600">Quiz Title</th>
                                        <th className="px-6 py-4 font-semibold text-gray-600">Marks</th>
                                        <th className="px-6 py-4 font-semibold text-gray-600">Percentage</th>
                                        <th className="px-6 py-4 font-semibold text-gray-600">Date</th>
                                        <th className="px-6 py-4 font-semibold text-gray-600 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                                                Loading results...
                                            </td>
                                        </tr>
                                    ) : filteredResults.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                                                No manual results found for this teacher
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredResults.map((result) => (
                                            <tr key={result.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                                                            <User size={16} />
                                                        </div>
                                                        <span className="font-medium text-gray-900">{result.studentName || 'Unknown'}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-gray-600">{result.studentRollNumber || 'N/A'}</td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center space-x-2">
                                                        <FileText size={16} className="text-gray-400" />
                                                        <span className="text-gray-900">{result.TeacherTest?.title}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="font-medium text-gray-900">{result.obtainedMarks}</span>
                                                    <span className="text-gray-500"> / {result.totalMarks}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${(result.obtainedMarks / result.totalMarks) >= 0.5
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-red-100 text-red-800'
                                                        }`}>
                                                        {Math.round((result.obtainedMarks / result.totalMarks) * 100)}%
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-gray-600">
                                                    {new Date(result.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <motion.button
                                                        whileHover={{ scale: 1.1 }}
                                                        whileTap={{ scale: 0.95 }}
                                                        onClick={() => openEditModal(result)}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    >
                                                        <Edit2 size={18} />
                                                    </motion.button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Upload Modal */}
            <AnimatePresence>
                {showUploadModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 font-sans">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-xl shadow-xl w-full max-w-2xl mx-4 overflow-hidden"
                        >
                            <div className="flex justify-between items-center p-6 border-b border-gray-200">
                                <h2 className="text-xl font-bold text-gray-800">Upload Teacher Quiz</h2>
                                <button
                                    onClick={() => setShowUploadModal(false)}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleUploadQuiz} className="p-6 space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Class Code</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. CLASS-101"
                                        value={uploadData.classCode}
                                        onChange={e => setUploadData({ ...uploadData, classCode: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Students will use this code to access the quiz.</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Questions (JSON Format)
                                    </label>
                                    <textarea
                                        required
                                        rows={10}
                                        placeholder={`[
  {
    "questionText": "What is 2+2?",
    "options": ["1", "2", "3", "4"],
    "correctAnswer": "4"
  }
]`}
                                        value={uploadData.questionsText}
                                        onChange={e => setUploadData({ ...uploadData, questionsText: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-sm"
                                    />
                                </div>
                                <div className="flex justify-end space-x-3">
                                    <button
                                        type="button"
                                        onClick={() => setShowUploadModal(false)}
                                        className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                                    >
                                        Upload Quiz
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Edit Modal */}
            <AnimatePresence>
                {showEditModal && editingResult && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden"
                        >
                            <div className="flex justify-between items-center p-6 border-b border-gray-200">
                                <h2 className="text-xl font-bold text-gray-800">Edit Student Result</h2>
                                <button
                                    onClick={() => setShowEditModal(false)}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleUpdateResult} className="p-6 space-y-4">
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <p className="text-sm text-gray-600">Student</p>
                                    <p className="font-medium text-gray-900">{editingResult.studentName}</p>
                                    <p className="text-sm text-gray-500 mt-1">{editingResult.TeacherTest?.title}</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Obtained Marks *
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        max={editFormData.totalMarks}
                                        value={editFormData.obtainedMarks}
                                        onChange={(e) => setEditFormData({ ...editFormData, obtainedMarks: parseFloat(e.target.value) })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Total Marks *
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        value={editFormData.totalMarks}
                                        onChange={(e) => setEditFormData({ ...editFormData, totalMarks: parseFloat(e.target.value) })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    />
                                </div>

                                <div className="bg-indigo-50 p-4 rounded-lg">
                                    <p className="text-sm text-gray-700">New Percentage:</p>
                                    <p className="text-2xl font-bold text-indigo-600">
                                        {editFormData.totalMarks > 0
                                            ? Math.round((editFormData.obtainedMarks / editFormData.totalMarks) * 100)
                                            : 0}%
                                    </p>
                                </div>

                                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                                    <button
                                        type="button"
                                        onClick={() => setShowEditModal(false)}
                                        className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        type="submit"
                                        className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-lg"
                                    >
                                        <Save size={20} />
                                        <span>Update Result</span>
                                    </motion.button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminTeacherResults;
