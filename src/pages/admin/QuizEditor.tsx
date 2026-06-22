import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Upload, X, Plus, Save, ArrowLeft, Image as ImageIcon, FileText } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { cn } from '../../lib/utils';
import BulkImportModal from '../../components/quiz/BulkImportModal';

import { useQuiz } from '../../context/QuizContext';
import { useAuth } from '../../context/AuthContext';

export default function QuizEditor() {
    const navigate = useNavigate();
    const { id } = useParams();
    const { addQuiz, updateQuiz, getQuiz } = useQuiz();
    const { user } = useAuth();

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [categories, setCategories] = useState<any[]>([]);
    const [category, setCategory] = useState('');
    const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Easy');
    const [timeLimit, setTimeLimit] = useState(15);
    const [coverImage, setCoverImage] = useState<string | null>(null);
    const [questions, setQuestions] = useState([
        { id: 1, text: '', image: null as string | null, options: ['', '', '', ''], correct: 0 }
    ]);
    const [saving, setSaving] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/public/categories');
                if (response.ok) {
                    const data = await response.json();
                    setCategories(data);
                    // Set default category if creating new quiz
                    if (!id && data.length > 0) {
                        setCategory(data[0].id.toString());
                    }
                }
            } catch (error) {
                console.error('Failed to fetch categories', error);
                setErrorMessage('Failed to load categories. Please refresh the page.');
            }
        };
        fetchCategories();
    }, [id]);

    useEffect(() => {
        const fetchQuizDetails = async () => {
            if (id) {
                // First try to get basic details from context to show something immediately
                const contextQuiz = getQuiz(id);
                if (contextQuiz) {
                    setTitle(contextQuiz.title);
                    setDescription(contextQuiz.description);
                    // ... other basic fields if desired
                }

                try {
                    const token = user?.token || localStorage.getItem('muka_user') ? JSON.parse(localStorage.getItem('muka_user')!).token : null;
                    const response = await fetch(`http://localhost:5000/api/admin/quizzes/${id}`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });

                    if (response.ok) {
                        const quizData = await response.json();
                        setTitle(quizData.title);
                        setDescription(quizData.description);
                        setCategory(quizData.categoryId ? quizData.categoryId.toString() : '');
                        setDifficulty(quizData.difficulty);
                        setTimeLimit(quizData.timeLimit || 15);
                        setCoverImage(quizData.thumbnailUrl);

                        if (quizData.questions && Array.isArray(quizData.questions)) {
                            const transformedQuestions = quizData.questions.map((q: any, index: number) => {
                                let parsedOptions = q.options;
                                if (typeof parsedOptions === 'string') {
                                    try {
                                        parsedOptions = JSON.parse(parsedOptions);
                                    } catch (e) {
                                        parsedOptions = ['', '', '', ''];
                                    }
                                }
                                if (!Array.isArray(parsedOptions)) parsedOptions = ['', '', '', ''];

                                let parsedCorrect = 0;
                                if (Array.isArray(q.correctAnswers) && q.correctAnswers.length > 0) {
                                    parsedCorrect = parsedOptions.indexOf(q.correctAnswers[0]);
                                }

                                return {
                                    id: q.id || Date.now() + index,
                                    text: q.question || q.text || '',
                                    image: q.image || null,
                                    options: parsedOptions,
                                    correct: parsedCorrect !== -1 ? parsedCorrect : 0
                                };
                            });
                            setQuestions(transformedQuestions);
                        }
                    }
                } catch (error) {
                    console.error("Failed to fetch full quiz details", error);
                }
            }
        };
        fetchQuizDetails();
    }, [id, categories]);

    const handlePublish = async () => {
        if (!title) {
            setErrorMessage('Please enter a title');
            setTimeout(() => setErrorMessage(null), 3000);
            return;
        }

        setSaving(true);
        setErrorMessage(null);

        try {
            // Transform questions from editor format to API format
            const transformedQuestions = questions.map(q => ({
                id: q.id,
                question: q.text,
                text: q.text,
                options: q.options,
                correct: q.correct,
                correctAnswers: [q.options[q.correct]],
                image: q.image,
                timeLimit: undefined
            }));

            const quizData = {
                id: id ? Number(id) : Date.now(),
                title,
                description,
                thumbnailUrl: coverImage || 'https://placehold.co/600x400/6366f1/ffffff?text=Quiz',
                author: {
                    name: user?.name || 'Admin',
                    avatarUrl: user?.avatarUrl || 'https://placehold.co/100x100',
                },
                stats: {
                    questions: questions.length,
                    timeMinutes: timeLimit,
                    plays: id ? (getQuiz(id)?.stats.plays || 0) : 0,
                },
                difficulty,
                category,
                status: 'published' as const,
                visibility: true,
                publishedAt: id ? (getQuiz(id)?.publishedAt || new Date().toISOString()) : new Date().toISOString(),
                questions: transformedQuestions
            };

            if (id) {
                await updateQuiz(quizData);
            } else {
                await addQuiz(quizData);
            }
            navigate('/admin/quizzes');
        } catch (error: any) {
            console.error('Error saving quiz:', error);
            setErrorMessage(error.message || 'Failed to save quiz. Please try again.');
            setSaving(false);
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Simulate upload by creating a fake URL
            const fakeUrl = URL.createObjectURL(file);
            setCoverImage(fakeUrl);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (file) {
            const fakeUrl = URL.createObjectURL(file);
            setCoverImage(fakeUrl);
        }
    };

    const [isImportModalOpen, setIsImportModalOpen] = useState(false);

    const addQuestion = () => {
        setQuestions([...questions, {
            id: Date.now(),
            text: '',
            image: null,
            options: ['', '', '', ''],
            correct: 0
        }]);
    };

    const handleBulkImport = (newQuestions: any[]) => {
        // If the current list has only one empty question, replace it
        if (questions.length === 1 && !questions[0].text && questions[0].options.every(o => !o)) {
            setQuestions(newQuestions);
        } else {
            setQuestions([...questions, ...newQuestions]);
        }
    };

    const removeQuestion = (id: number) => {
        if (questions.length > 1) {
            setQuestions(questions.filter(q => q.id !== id));
        }
    };

    const handleQuestionChange = (id: number, field: string, value: any) => {
        setQuestions(questions.map(q =>
            q.id === id ? { ...q, [field]: value } : q
        ));
    };

    const handleOptionChange = (questionId: number, optionIndex: number, value: string) => {
        setQuestions(questions.map(q => {
            if (q.id === questionId) {
                const newOptions = [...q.options];
                newOptions[optionIndex] = value;
                return { ...q, options: newOptions };
            }
            return q;
        }));
    };

    return (
        <>
            <div className="max-w-4xl mx-auto space-y-8 pb-20">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="ghost" size="icon" onClick={() => navigate('/admin/quizzes')}>
                            <ArrowLeft size={20} />
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900">{id ? 'Edit Quiz' : 'Create New Quiz'}</h1>
                            <p className="text-slate-600">{id ? 'Update quiz details' : 'Fill in the details below'}</p>
                        </div>
                    </div>
                    <div className="flex space-x-3">
                        <Button
                            variant="secondary"
                            onClick={() => setIsImportModalOpen(true)}
                        >
                            <FileText size={18} className="mr-2" /> Quick Import
                        </Button>
                        <Button variant="secondary" disabled={saving}>Save Draft</Button>
                        <Button
                            leftIcon={<Save size={18} />}
                            onClick={handlePublish}
                            disabled={saving}
                        >
                            {saving ? 'Saving...' : (id ? 'Update Quiz' : 'Publish Quiz')}
                        </Button>
                    </div>
                </div>

                {/* Error Message Toast */}
                {errorMessage && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center justify-between animate-in fade-in slide-in-from-top-2 duration-300">
                        <span>{errorMessage}</span>
                        <button onClick={() => setErrorMessage(null)} className="text-red-500 hover:text-red-700">
                            <X size={18} />
                        </button>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Quiz Details */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Quiz Title</label>
                                <input
                                    type="text"
                                    placeholder="e.g., Advanced React Patterns"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="w-full h-11 px-4 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                                <textarea
                                    rows={3}
                                    placeholder="Brief description of what this quiz covers..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none resize-none"
                                />
                            </div>
                        </Card>

                        {/* Questions List */}
                        <div className="space-y-4">
                            {questions.map((q, index) => (
                                <Card key={q.id} className="p-6 relative group">
                                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="text-red-500 hover:bg-red-50"
                                            onClick={() => removeQuestion(q.id)}
                                        >
                                            <X size={18} />
                                        </Button>
                                    </div>

                                    <div className="flex items-start space-x-4">
                                        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-sm">
                                            {index + 1}
                                        </span>
                                        <div className="flex-1 space-y-4">
                                            <input
                                                type="text"
                                                placeholder="Question text..."
                                                value={q.text}
                                                onChange={(e) => handleQuestionChange(q.id, 'text', e.target.value)}
                                                className="w-full font-medium bg-transparent border-b border-slate-200 focus:border-primary-500 outline-none pb-2 transition-colors"
                                            />

                                            {/* Image Upload for Question */}
                                            <div className="flex items-center space-x-4">
                                                <button className="flex items-center space-x-2 text-sm text-slate-500 hover:text-primary-600 transition-colors">
                                                    <ImageIcon size={16} />
                                                    <span>Add Image</span>
                                                </button>
                                            </div>

                                            {/* Options */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                {q.options.map((opt, i) => (
                                                    <div key={i} className="flex items-center space-x-2">
                                                        <div
                                                            className={`w-8 h-8 rounded-full border-2 cursor-pointer flex items-center justify-center font-bold text-xs transition-colors ${q.correct === i ? 'border-primary-500 bg-primary-500 text-white' : 'border-slate-300 text-slate-500 hover:border-primary-400'}`}
                                                            onClick={() => handleQuestionChange(q.id, 'correct', i)}
                                                            title="Click to mark as correct answer"
                                                        >
                                                            {String.fromCharCode(65 + i)}
                                                        </div>
                                                        <input
                                                            type="text"
                                                            placeholder={`Option ${String.fromCharCode(65 + i)}`}
                                                            value={opt}
                                                            onChange={(e) => handleOptionChange(q.id, i, e.target.value)}
                                                            className="flex-1 h-10 px-3 rounded-lg bg-white border border-slate-200 focus:border-primary-500 outline-none text-sm transition-all shadow-sm"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </Card>
                            ))}

                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <Button
                                variant="secondary"
                                className="w-full border-dashed border-2 border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-primary-400 text-slate-500"
                                onClick={addQuestion}
                            >
                                <Plus size={20} className="mr-2" /> Add Question
                            </Button>
                            <Button
                                variant="secondary"
                                className="w-full border-dashed border-2 border-indigo-200 bg-indigo-50 hover:bg-indigo-100 hover:border-indigo-400 text-indigo-600"
                                onClick={() => setIsImportModalOpen(true)}
                            >
                                <FileText size={20} className="mr-2" /> Quick Import
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Right Column: Settings & Cover */}
                <div className="space-y-6">
                    <Card className="p-6">
                        <h3 className="font-bold text-slate-900 mb-4">Quiz Cover</h3>
                        <div
                            className={cn(
                                "border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-all h-48 relative overflow-hidden",
                                coverImage ? "border-transparent" : "border-slate-300 hover:border-primary-500 hover:bg-primary-50"
                            )}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/*"
                                onChange={handleImageUpload}
                            />

                            {coverImage ? (
                                <>
                                    <img src={coverImage} alt="Cover" className="absolute inset-0 w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                        <span className="text-white font-medium">Change Image</span>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center mb-3">
                                        <Upload size={24} />
                                    </div>
                                    <p className="text-sm font-medium text-slate-700">Click to upload</p>
                                    <p className="text-xs text-slate-500 mt-1">or drag and drop</p>
                                </>
                            )}
                        </div>
                    </Card>

                    <Card className="p-6 space-y-4">
                        <h3 className="font-bold text-slate-900 mb-2">Settings</h3>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full h-10 px-3 rounded-lg bg-slate-50 border border-slate-200 outline-none focus:border-primary-500"
                            >
                                {categories.length === 0 && <option value="">Loading categories...</option>}
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Difficulty</label>
                            <select
                                value={difficulty}
                                onChange={(e) => setDifficulty(e.target.value as any)}
                                className="w-full h-10 px-3 rounded-lg bg-slate-50 border border-slate-200 outline-none focus:border-primary-500"
                            >
                                <option>Easy</option>
                                <option>Medium</option>
                                <option>Hard</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Time Limit (mins)</label>
                            <input
                                type="number"
                                value={timeLimit}
                                onChange={(e) => setTimeLimit(Number(e.target.value))}
                                className="w-full h-10 px-3 rounded-lg bg-slate-50 border border-slate-200 outline-none focus:border-primary-500"
                            />
                        </div>
                    </Card>
                </div>

                <BulkImportModal
                    isOpen={isImportModalOpen}
                    onClose={() => setIsImportModalOpen(false)}
                    onImport={handleBulkImport}
                />
            </div>
        </>
    );
}
