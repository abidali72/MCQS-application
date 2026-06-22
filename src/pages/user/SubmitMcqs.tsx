import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Send,
    CheckCircle2,
    AlertCircle,
    Loader2,
    HelpCircle,
    BookOpen,
    Target,
    Layers,
    Type,
    ListChecks,
    Info,
    ArrowRight
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import api from '@/utils/api';

const entryTests = [
    'MDCAT', 'ECAT', 'NTS', 'CSS', 'FPSC', 'PPSC', 'SPSC', 'KPPSC', 'BPSC', 'LAT', 'GAT', 'Other'
];

const subjects = [
    'Physics Mcqs', 'Chemistry Mcqs', 'Biology Mcqs', 'English Mcqs', 'Maths Mcqs',
    'Computer Mcqs', 'General Knowledge MCQs', 'Pak Study Mcqs',
    'Islamic Studies Mcqs', 'Pedagogy Mcqs', 'URDU Mcqs', 'Everyday Science Mcqs'
];

const SubmitMcqs: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        examType: 'MDCAT',
        subject: 'Physics Mcqs',
        question: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctAnswer: 'A',
        explanation: '',
        difficulty: 'medium',
        chapter: ''
    });

    const [charCounts, setCharCounts] = useState({
        question: 0,
        explanation: 0
    });

    useEffect(() => {
        setCharCounts({
            question: formData.question.length,
            explanation: formData.explanation.length
        });
    }, [formData.question, formData.explanation]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // Validation
        if (!formData.question || !formData.optionA || !formData.optionB || !formData.optionC || !formData.optionD) {
            setError('Please fill in the question and all four options.');
            setLoading(false);
            return;
        }

        try {
            const mcqData = {
                question: formData.question,
                options: [formData.optionA, formData.optionB, formData.optionC, formData.optionD],
                correctAnswers: [formData[`option${formData.correctAnswer}` as keyof typeof formData]],
                explanation: formData.explanation,
                subject: formData.subject,
                examType: formData.examType,
                difficulty: formData.difficulty,
                chapter: formData.chapter
            };

            await api.post('/submissions', mcqData);
            setSuccess(true);
            setFormData({
                examType: 'MDCAT',
                subject: 'Physics',
                question: '',
                optionA: '',
                optionB: '',
                optionC: '',
                optionD: '',
                correctAnswer: 'A',
                explanation: '',
                difficulty: 'medium',
                chapter: ''
            });

            // Redirect after 3 seconds
            setTimeout(() => {
                setSuccess(false);
                navigate('/user/my-submissions');
            }, 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            {/* Header Section */}
            <div className="text-center mb-10">
                <h1 className="text-4xl font-extrabold text-slate-900 mb-3 bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-600">
                    Contribute to MCQs Bank
                </h1>
                <p className="text-slate-600 text-lg max-w-2xl mx-auto">
                    Help your fellow students by submitting high-quality MCQs. Your contributions
                    will be reviewed by our team and published once approved.
                </p>
            </div>

            {/* Main Form */}
            <div className="bg-white/70 backdrop-blur-xl border border-white/40 shadow-2xl rounded-3xl overflow-hidden">
                <div className="p-8">
                    {success ? (
                        <div className="flex flex-col items-center justify-center py-12 animate-in zoom-in duration-300">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                                <CheckCircle2 className="w-12 h-12 text-green-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-900 mb-2">Submission Successful!</h2>
                            <p className="text-slate-600 mb-8 text-center">
                                Your question has been submitted for review. Thank you for your contribution!
                            </p>
                            <Button onClick={() => navigate('/user/my-submissions')} className="flex items-center gap-2">
                                View My Submissions <ArrowRight size={18} />
                            </Button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-8">
                            {error && (
                                <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl flex items-center gap-3 animate-in slide-in-from-top-2">
                                    <AlertCircle size={20} />
                                    <p className="text-sm font-medium">{error}</p>
                                </div>
                            )}

                            {/* Test & Subject Selection */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                        <Target size={16} className="text-primary-500" /> Entry Test
                                    </label>
                                    <select
                                        name="examType"
                                        value={formData.examType}
                                        onChange={handleInputChange}
                                        className="w-full h-11 px-4 rounded-xl bg-slate-50 border-transparent focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none"
                                    >
                                        {entryTests.map(test => (
                                            <option key={test} value={test}>{test}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                        <BookOpen size={16} className="text-secondary-500" /> Subject
                                    </label>
                                    <select
                                        name="subject"
                                        value={formData.subject}
                                        onChange={handleInputChange}
                                        className="w-full h-11 px-4 rounded-xl bg-slate-50 border-transparent focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none"
                                    >
                                        {subjects.map(sub => (
                                            <option key={sub} value={sub}>{sub}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Chapter & Difficulty */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                        <Layers size={16} className="text-purple-500" /> Chapter / Topic (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        name="chapter"
                                        placeholder="e.g. Thermodynamics, Algebra..."
                                        value={formData.chapter}
                                        onChange={handleInputChange}
                                        className="w-full h-11 px-4 rounded-xl bg-slate-50 border-transparent focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                        <Info size={16} className="text-orange-500" /> Difficulty
                                    </label>
                                    <select
                                        name="difficulty"
                                        value={formData.difficulty}
                                        onChange={handleInputChange}
                                        className="w-full h-11 px-4 rounded-xl bg-slate-50 border-transparent focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none"
                                    >
                                        <option value="easy">Easy</option>
                                        <option value="medium">Medium</option>
                                        <option value="hard">Hard</option>
                                    </select>
                                </div>
                            </div>

                            {/* Question Textarea */}
                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                        <Type size={16} className="text-pink-500" /> Question Text
                                    </label>
                                    <span className="text-xs text-slate-400">{charCounts.question} characters</span>
                                </div>
                                <textarea
                                    name="question"
                                    placeholder="Type your question here..."
                                    value={formData.question}
                                    onChange={handleInputChange}
                                    className="w-full min-h-[120px] p-4 rounded-xl bg-slate-50 border-transparent focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none resize-none"
                                />
                            </div>

                            {/* Options */}
                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                    <ListChecks size={16} className="text-blue-500" /> Options
                                </label>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {['A', 'B', 'C', 'D'].map((opt) => (
                                        <div key={opt} className="relative group">
                                            <div className="absolute left-4 top-1/2 -translate-y-1/2 w-7 h-7 bg-slate-200 text-slate-600 rounded-lg flex items-center justify-center font-bold text-xs group-focus-within:bg-primary-500 group-focus-within:text-white transition-colors">
                                                {opt}
                                            </div>
                                            <input
                                                type="text"
                                                name={`option${opt}`}
                                                placeholder={`Option ${opt}`}
                                                value={formData[`option${opt}` as keyof typeof formData] as string}
                                                onChange={handleInputChange}
                                                className="w-full h-12 pl-14 pr-4 rounded-xl bg-slate-50 border-transparent focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Correct Answer Selection */}
                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                    <CheckCircle2 size={16} className="text-green-500" /> Correct Answer
                                </label>
                                <div className="flex flex-wrap gap-4">
                                    {['A', 'B', 'C', 'D'].map((opt) => (
                                        <button
                                            key={opt}
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, correctAnswer: opt }))}
                                            className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg transition-all ${formData.correctAnswer === opt
                                                ? 'bg-primary-600 text-white shadow-lg shadow-primary-200 ring-4 ring-primary-100'
                                                : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                                                }`}
                                        >
                                            {opt}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Explanation */}
                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                        <HelpCircle size={16} className="text-yellow-500" /> Explanation / Solution (Optional)
                                    </label>
                                    <span className="text-xs text-slate-400">{charCounts.explanation} characters</span>
                                </div>
                                <textarea
                                    name="explanation"
                                    placeholder="Provide a detailed explanation to help students understand the correct answer..."
                                    value={formData.explanation}
                                    onChange={handleInputChange}
                                    className="w-full min-h-[100px] p-4 rounded-xl bg-slate-50 border-transparent focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none resize-none"
                                />
                            </div>

                            {/* Submit Button */}
                            <div className="pt-6">
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full h-14 rounded-2xl bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white font-bold text-lg shadow-xl shadow-primary-100 flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="animate-spin" /> Submitting...
                                        </>
                                    ) : (
                                        <>
                                            <Send size={20} /> Submit MCQ
                                        </>
                                    )}
                                </Button>
                                <p className="text-center text-slate-400 text-xs mt-4">
                                    By submitting, you agree to our terms of contribution and quality standards.
                                </p>
                            </div>
                        </form>
                    )}
                </div>
            </div>

            {/* Guide Section */}
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                        <CheckCircle2 className="w-6 h-6 text-blue-600" />
                    </div>
                    <h3 className="font-bold text-slate-900 mb-2">Be Precise</h3>
                    <p className="text-sm text-slate-600">Ensure question is clear and has only one scientifically correct answer.</p>
                </div>
                <div className="p-6 bg-purple-50/50 rounded-2xl border border-purple-100">
                    <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                        <Type className="w-6 h-6 text-purple-600" />
                    </div>
                    <h3 className="font-bold text-slate-900 mb-2">Detailed Solution</h3>
                    <p className="text-sm text-slate-600">Providing a good explanation increases the chance of your question being approved.</p>
                </div>
                <div className="p-6 bg-pink-50/50 rounded-2xl border border-pink-100">
                    <div className="w-10 h-10 bg-pink-100 rounded-xl flex items-center justify-center mb-4">
                        <AlertCircle className="w-6 h-6 text-pink-600" />
                    </div>
                    <h3 className="font-bold text-slate-900 mb-2">No Duplicates</h3>
                    <p className="text-sm text-slate-600">Search the database before submitting to ensure the question doesn't already exist.</p>
                </div>
            </div>
        </div>
    );
};

export default SubmitMcqs;
