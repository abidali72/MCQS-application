import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, X, Save, ClipboardList } from 'lucide-react';

interface Test {
    id: number;
    title: string;
    totalMarks: number;
}

interface Result {
    id: number;
    studentId: string;
    obtainedMarks: number;
    totalMarks: number;
    testId: number;
}

const ResultManager = () => {
    const [tests, setTests] = useState<Test[]>([]);
    const [results, setResults] = useState<Result[]>([]);
    const [selectedTestId, setSelectedTestId] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingResult, setEditingResult] = useState<Result | null>(null);
    const [formData, setFormData] = useState({
        studentId: '',
        obtainedMarks: ''
    });

    useEffect(() => {
        fetchTests();
    }, []);

    useEffect(() => {
        if (selectedTestId) {
            fetchResults(selectedTestId);
        } else {
            setResults([]);
        }
    }, [selectedTestId]);

    const fetchTests = async () => {
        try {
            const token = localStorage.getItem('teacherToken');
            const response = await fetch('http://localhost:5000/api/teachers/tests/all', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();
            setTests(data);
        } catch (error) {
            console.error('Error fetching tests:', error);
        }
    };

    const fetchResults = async (testId: string) => {
        setLoading(true);
        try {
            const token = localStorage.getItem('teacherToken');
            const response = await fetch(`http://localhost:5000/api/teachers/tests/${testId}/results`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await response.json();
            setResults(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching results:', error);
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('teacherToken');
            const url = editingResult
                ? `http://localhost:5000/api/teachers/results/${editingResult.id}`
                : 'http://localhost:5000/api/teachers/results';

            const method = editingResult ? 'PUT' : 'POST';
            const body = editingResult
                ? JSON.stringify({ obtainedMarks: formData.obtainedMarks })
                : JSON.stringify({ ...formData, testId: selectedTestId });

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body
            });

            if (response.ok) {
                fetchResults(selectedTestId);
                setShowAddModal(false);
                setEditingResult(null);
                setFormData({ studentId: '', obtainedMarks: '' });
            }
        } catch (error) {
            console.error('Error saving result:', error);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this result?')) {
            try {
                const token = localStorage.getItem('teacherToken');
                await fetch(`http://localhost:5000/api/teachers/results/${id}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${token}` }
                });
                fetchResults(selectedTestId);
            } catch (error) {
                console.error('Error deleting result:', error);
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Student Results</h1>
                <button
                    onClick={() => {
                        if (!selectedTestId) {
                            alert('Please select a test first');
                            return;
                        }
                        setEditingResult(null);
                        setFormData({ studentId: '', obtainedMarks: '' });
                        setShowAddModal(true);
                    }}
                    disabled={!selectedTestId}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${!selectedTestId
                            ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                        }`}
                >
                    <Plus size={20} />
                    <span>Add Result</span>
                </button>
            </div>

            {/* Test Selector */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Test</label>
                <select
                    value={selectedTestId}
                    onChange={(e) => setSelectedTestId(e.target.value)}
                    className="w-full md:w-1/3 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                    <option value="">-- Select a Test --</option>
                    {tests.map((test) => (
                        <option key={test.id} value={test.id}>
                            {test.title} (Max Marks: {test.totalMarks})
                        </option>
                    ))}
                </select>
            </div>

            {/* Results List */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 font-semibold text-gray-600">Student ID</th>
                                <th className="px-6 py-4 font-semibold text-gray-600">Obtained Marks</th>
                                <th className="px-6 py-4 font-semibold text-gray-600">Total Marks</th>
                                <th className="px-6 py-4 font-semibold text-gray-600">Percentage</th>
                                <th className="px-6 py-4 font-semibold text-gray-600 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {!selectedTestId ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                        Select a test to view results
                                    </td>
                                </tr>
                            ) : loading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                        Loading results...
                                    </td>
                                </tr>
                            ) : results.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                        No results found for this test
                                    </td>
                                </tr>
                            ) : (
                                results.map((result) => (
                                    <tr key={result.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-gray-900">{result.studentId}</td>
                                        <td className="px-6 py-4 text-gray-600">{result.obtainedMarks}</td>
                                        <td className="px-6 py-4 text-gray-600">{result.totalMarks}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${(result.obtainedMarks / result.totalMarks) >= 0.5
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-red-100 text-red-800'
                                                }`}>
                                                {Math.round((result.obtainedMarks / result.totalMarks) * 100)}%
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end space-x-2">
                                                <button
                                                    onClick={() => {
                                                        setEditingResult(result);
                                                        setFormData({
                                                            studentId: result.studentId,
                                                            obtainedMarks: result.obtainedMarks.toString()
                                                        });
                                                        setShowAddModal(true);
                                                    }}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(result.id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add/Edit Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden"
                        >
                            <div className="flex justify-between items-center p-6 border-b border-gray-200">
                                <h2 className="text-xl font-bold text-gray-800">
                                    {editingResult ? 'Edit Result' : 'Add Result'}
                                </h2>
                                <button
                                    onClick={() => setShowAddModal(false)}
                                    className="text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Student ID
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        disabled={!!editingResult}
                                        value={formData.studentId}
                                        onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Obtained Marks
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        max={tests.find(t => t.id === parseInt(selectedTestId))?.totalMarks}
                                        value={formData.obtainedMarks}
                                        onChange={(e) => setFormData({ ...formData, obtainedMarks: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Max Marks: {tests.find(t => t.id === parseInt(selectedTestId))?.totalMarks}
                                    </p>
                                </div>

                                <div className="flex justify-end space-x-3 mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowAddModal(false)}
                                        className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                                    >
                                        <Save size={20} />
                                        <span>{editingResult ? 'Update Result' : 'Save Result'}</span>
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ResultManager;
