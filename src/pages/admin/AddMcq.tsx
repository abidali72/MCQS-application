import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Save, CheckCircle, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useAuth } from '../../context/AuthContext';

export default function AddMcq() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [categories, setCategories] = useState<any[]>([]);

    // Batch settings state
    const [batchSettings, setBatchSettings] = useState({
        examType: 'general',
        categoryId: '',
        difficulty: 'medium',
        chapter: ''
    });

    // Fetch categories on mount
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                // Use public/categories as in QuizEditor or admin/categories if protected.
                // Assuming public is fine as per other pages.
                const response = await axios.get('http://localhost:5000/api/public/categories');
                setCategories(response.data);
                if (response.data.length > 0) {
                    setBatchSettings(prev => ({ ...prev, categoryId: response.data[0].id }));
                }
            } catch (error) {
                console.error('Error fetching categories:', error);
            }
        };
        fetchCategories();
    }, []);

    const [questions, setQuestions] = useState([
        {
            id: Date.now(),
            question: '',
            options: { A: '', B: '', C: '', D: '' },
            correctOption: 'A',
            explanation: ''
        }
    ]);

    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

    const handleBatchChange = (field: string, value: string) => {
        setBatchSettings(prev => ({ ...prev, [field]: value }));
    };

    const handleQuestionChange = (id: number, field: string, value: any) => {
        setQuestions(prev => prev.map(q => q.id === id ? { ...q, [field]: value } : q));
    };

    const handleOptionChange = (id: number, option: string, value: string) => {
        setQuestions(prev => prev.map(q => q.id === id ? {
            ...q,
            options: { ...q.options, [option]: value }
        } : q));
    };

    const addQuestion = () => {
        setQuestions(prev => [...prev, {
            id: Date.now(),
            question: '',
            options: { A: '', B: '', C: '', D: '' },
            correctOption: 'A',
            explanation: ''
        }]);
    };

    const removeQuestion = (id: number) => {
        if (questions.length > 1) {
            setQuestions(prev => prev.filter(q => q.id !== id));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('idle');

        // Validation
        const isValid = questions.every(q => q.question && q.options.A && q.options.B);
        if (!isValid || !batchSettings.chapter || !batchSettings.categoryId) {
            setStatus('error');
            return;
        }

        console.log('Submitting Batch:', { batchSettings, questions });

        try {
            const token = user?.token;
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            };

            for (const q of questions) {
                const mcqData = {
                    question: q.question,
                    options: [q.options.A, q.options.B, q.options.C, q.options.D],
                    correctAnswers: [q.options[q.correctOption as keyof typeof q.options]],
                    explanation: q.explanation,
                    category: batchSettings.categoryId, // Send selected category ID
                    difficulty: batchSettings.difficulty,
                    examType: batchSettings.examType,
                    chapter: batchSettings.chapter,
                };

                await axios.post('http://localhost:5000/api/admin/mcqs', mcqData, config);
            }

            setStatus('success');
            // Reset questions but keep settings
            setQuestions([{
                id: Date.now(),
                question: '',
                options: { A: '', B: '', C: '', D: '' },
                correctOption: 'A',
                explanation: ''
            }]);
            setTimeout(() => setStatus('idle'), 3000);
        } catch (error) {
            console.error('Error adding MCQs:', error);
            setStatus('error');
        }
    };

    return (
        <div className="space-y-6 pb-20">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Add MCQs (Bulk)</h1>
                    <p className="text-slate-500">Add multiple questions for a specific chapter.</p>
                </div>
            </div>

            {/* Batch Settings */}
            <Card className="p-6 border-slate-200 shadow-sm bg-slate-50">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Batch Settings</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Exam Type</label>
                        <select
                            value={batchSettings.examType}
                            onChange={(e) => handleBatchChange('examType', e.target.value)}
                            className="w-full h-10 px-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none"
                        >
                            <option value="general">General</option>
                            <option value="mdcat">MDCAT</option>
                            <option value="ecat">ECAT</option>
                            <option value="late">LATE</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Category / Subject</label>
                        <select
                            value={batchSettings.categoryId}
                            onChange={(e) => handleBatchChange('categoryId', e.target.value)}
                            className="w-full h-10 px-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none"
                        >
                            <option value="">Select Category</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Difficulty</label>
                        <select
                            value={batchSettings.difficulty}
                            onChange={(e) => handleBatchChange('difficulty', e.target.value)}
                            className="w-full h-10 px-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none"
                        >
                            <option value="easy">Easy</option>
                            <option value="medium">Medium</option>
                            <option value="hard">Hard</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Chapter Name</label>
                        <input
                            type="text"
                            value={batchSettings.chapter}
                            onChange={(e) => handleBatchChange('chapter', e.target.value)}
                            placeholder="e.g. Chapter 1: Cell Structure"
                            className="w-full h-10 px-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none"
                        />
                    </div>
                </div>
            </Card>

            <form onSubmit={handleSubmit} className="space-y-6">
                {questions.map((q, index) => (
                    <Card key={q.id} className="p-6 border-slate-200 shadow-sm relative group">
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="text-red-500 hover:bg-red-50"
                                onClick={() => removeQuestion(q.id)}
                            >
                                <Trash2 size={18} />
                            </Button>
                        </div>

                        <div className="flex items-center gap-2 mb-4">
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary-100 text-primary-700 text-xs font-bold">
                                {index + 1}
                            </span>
                            <h3 className="font-bold text-slate-700">Question {index + 1}</h3>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Question Text</label>
                                <textarea
                                    value={q.question}
                                    onChange={(e) => handleQuestionChange(q.id, 'question', e.target.value)}
                                    placeholder="Enter the question here..."
                                    rows={2}
                                    className="w-full p-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none resize-y"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Options</label>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {(['A', 'B', 'C', 'D'] as const).map((option) => (
                                        <div key={option} className="flex gap-3">
                                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold shrink-0 cursor-pointer transition-colors ${q.correctOption === option
                                                ? 'bg-green-100 text-green-700 border border-green-200'
                                                : 'bg-slate-100 text-slate-500 border border-slate-200 hover:border-primary-300'
                                                }`}
                                                onClick={() => handleQuestionChange(q.id, 'correctOption', option)}
                                            >
                                                {option}
                                            </div>
                                            <input
                                                type="text"
                                                value={q.options[option]}
                                                onChange={(e) => handleOptionChange(q.id, option, e.target.value)}
                                                placeholder={`Option ${option}`}
                                                className="flex-1 h-10 px-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-700">Explanation (Optional)</label>
                                <input
                                    type="text"
                                    value={q.explanation}
                                    onChange={(e) => handleQuestionChange(q.id, 'explanation', e.target.value)}
                                    placeholder="Explain the answer..."
                                    className="w-full h-10 px-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none"
                                />
                            </div>
                        </div>
                    </Card>
                ))}

                <div className="flex flex-col gap-4 sticky bottom-6 bg-white/80 backdrop-blur-md p-4 rounded-xl border border-slate-200 shadow-lg z-10">
                    <Button
                        type="button"
                        variant="outline"
                        className="w-full justify-center border-dashed border-2 border-primary-200 text-primary-700 hover:bg-primary-50"
                        onClick={addQuestion}
                    >
                        <Plus size={18} className="mr-2" /> Add Another Question
                    </Button>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            {status === 'success' && (
                                <span className="text-green-600 flex items-center gap-1 text-sm font-medium animate-in fade-in slide-in-from-left-2">
                                    <CheckCircle size={16} /> Saved Successfully
                                </span>
                            )}
                            {status === 'error' && (
                                <span className="text-red-600 flex items-center gap-1 text-sm font-medium animate-in fade-in slide-in-from-left-2">
                                    <AlertCircle size={16} /> Please fill all fields
                                </span>
                            )}
                        </div>
                        <Button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white shadow-md shadow-primary-200 px-8">
                            <Save size={18} className="mr-2" /> Save All Questions
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    );
}
