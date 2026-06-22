import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, ArrowRight, Clock } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

interface Question {
    id: number;
    question: string;
    options: string[];
    correctAnswers?: string[];
    timeLimit?: number;
}

export default function QuizPlayer() {
    const params = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    // If the path contains 'practice', treat it as practice mode
    const id = params.id || (location.pathname.includes('/practice') ? 'practice' : undefined);
    const { user, isLoading: authLoading } = useAuth();
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
    const [allAnswers, setAllAnswers] = useState<Record<number, string[]>>({});
    const [isAnswered, setIsAnswered] = useState(false);
    const [score, setScore] = useState(0);
    const [wrong, setWrong] = useState(0);
    const [showResults, setShowResults] = useState(false);
    const [loading, setLoading] = useState(true);
    const [timeLeft, setTimeLeft] = useState(600); // 10 minutes default
    const [quizTitle, setQuizTitle] = useState('');
    const [originalQuestions, setOriginalQuestions] = useState<Question[]>([]);

    const fetchQuiz = useCallback(async () => {
        if (!user || !user.token) {
            console.warn('FetchQuiz aborted: No user token available');
            return;
        }

        setLoading(true);
        try {
            // Mock data for Quiz ID 1 (100 Questions)
            if (id === '1') {
                const mockQuestions = Array.from({ length: 100 }, (_, i) => ({
                    id: i + 1,
                    question: `Question ${i + 1}: This is a sample question to test the quiz interface. What is the correct option?`,
                    options: ['Option A', 'Option B', 'Option C', 'Option D'],
                    correctAnswers: ['Option A'],
                    timeLimit: 1
                }));

                setQuestions(mockQuestions);
                setOriginalQuestions(mockQuestions);
                setQuizTitle('Introduction to Biology (100 MCQs)');
                setTimeLeft(100 * 60); // 100 minutes
                setLoading(false);
                return;
            }

            if (!user) {
                console.error("FetchQuiz: User is null in context!");
                return;
            }
            if (!user.token) {
                console.error("FetchQuiz: User exists but token is missing!", user);
                return;
            }

            const config = { headers: { Authorization: `Bearer ${user.token}` } };

            let data;
            if (id === 'practice') {
                const { subject, chapter } = location.state || {};
                const res = await axios.post('http://localhost:5000/api/user/quiz/generate', { subject, chapter }, config);
                data = { questions: res.data, title: `${subject} - ${chapter || 'Mixed'}`, duration: 10 };
            } else if (params.subjectName) {
                const res = await axios.get(`http://localhost:5000/api/public/subject-mcqs/${encodeURIComponent(params.subjectName)}`);
                data = {
                    questions: res.data.map((q: any, i: number) => ({
                        id: q.id,
                        question: q.question,
                        options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options,
                        correctAnswers: typeof q.correctAnswers === 'string' ? JSON.parse(q.correctAnswers) : q.correctAnswers,
                        timeLimit: q.timer || 1
                    })),
                    title: params.subjectName,
                    duration: (res.data.length * 1) // 1 min per question approx
                };
            } else if (id?.startsWith('code-')) {
                // Handle code-based access
                const code = id.replace('code-', '');
                const res = await axios.get(`http://localhost:5000/api/students/quiz/code/${code}`, config);
                const responseData = res.data;
                const fetchedQuestions = responseData.questions || [];

                data = {
                    questions: fetchedQuestions.map((q: any, i: number) => ({
                        id: i + 1,
                        ...q,
                        options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options
                    })),
                    title: responseData.quiz?.title || 'Quiz Code',
                    duration: responseData.quiz?.timeLimit || 10
                };
            } else {
                const res = await axios.get(`http://localhost:5000/api/user/quiz/start/${id}`, config);
                // New Format: { quiz: {...}, questions: [...] }
                const responseData = res.data;
                console.log('Quiz Start Response:', responseData);

                if (responseData.quiz && responseData.questions) {
                    data = {
                        questions: responseData.questions,
                        title: responseData.quiz.title,
                        duration: responseData.quiz.timeLimit
                    };
                } else {
                    // Fallback for old format if any cached or legacy
                    data = {
                        questions: responseData.questions || responseData, // if array
                        title: responseData.title || 'Quiz',
                        duration: responseData.timeLimit || 10
                    };
                }
            }

            setQuestions(data.questions || []);
            setOriginalQuestions(data.questions || []);
            setQuizTitle(data.title || 'Quiz');
            setTimeLeft((data.duration || 10) * 60);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching quiz:', error);
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                console.error("401 Unauthorized - Token might be invalid");
            }
            setLoading(false);
        }
    }, [id, location.state, user]);

    useEffect(() => {
        if (!authLoading) {
            if (!user) {
                // Redirect to login if not authenticated
                navigate('/login', { state: { from: location } });
                return;
            }
            fetchQuiz();
        }
    }, [fetchQuiz, user, authLoading, navigate, location]);

    useEffect(() => {
        if (timeLeft > 0 && !showResults && !loading) {
            const timer = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        handleSubmitQuiz();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [timeLeft, showResults, loading]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const handleOptionClick = (option: string) => {
        if (isAnswered) return;

        setSelectedOptions([option]);
        setAllAnswers(prev => ({ ...prev, [questions[currentQuestionIndex].id]: [option] }));
        setIsAnswered(true);

        const currentQ = questions[currentQuestionIndex];
        // For code-based quizzes, we might not have correctAnswers on frontend
        // So we just track the answer and don't show immediate feedback if not available
        if (currentQ.correctAnswers) {
            if (currentQ.correctAnswers.includes(option)) {
                setScore(s => s + 1);
            } else {
                setWrong(w => w + 1);
            }
        }
    };

    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setSelectedOptions([]);
            setIsAnswered(false);
        } else {
            handleSubmitQuiz();
        }
    };

    const handleSubmitQuiz = async () => {
        if (showResults) return;
        setShowResults(true);

        try {
            const { token } = user || {};
            const userAnswers = questions.map((q) => allAnswers[q.id]?.[0] || ''); // Simple array of answers

            if (!token) {
                console.error("Cannot submit quiz: No valid token found.");
                return;
            }

            if (id?.startsWith('code-')) {
                const code = id.replace('code-', '');
                const res = await axios.post(`http://localhost:5000/api/students/quiz/code/${code}/submit`, {
                    answers: userAnswers
                }, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                // Update score from server response
                if (res.data.score !== undefined) {
                    setScore(res.data.score);
                    setWrong(questions.length - res.data.score); // Approx
                }
            } else if (id === 'practice') {
                const { subject, chapter } = location.state || {};
                await axios.post('http://localhost:5000/api/user/quiz/submit/practice', {
                    userAnswers: questions.map(q => ({
                        questionId: q.id,
                        selectedOptions: allAnswers[q.id] || []
                    })),
                    timeTaken: (questions.length * (questions[0]?.timeLimit || 1) * 60) - timeLeft,
                    subject,
                    chapter
                }, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
        } catch (error) {
            console.error('Error submitting quiz:', error);
        }
    };

    const handleRetry = (shuffle: boolean) => {
        let newQuestions = [...originalQuestions];
        if (shuffle) {
            newQuestions.sort(() => Math.random() - 0.5);
        }
        setQuestions(newQuestions);
        setCurrentQuestionIndex(0);
        setSelectedOptions([]);
        setAllAnswers({});
        setIsAnswered(false);
        setScore(0);
        setWrong(0);
        setShowResults(false);
        setTimeLeft(600);
    };

    if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;

    if (showResults) {
        const percentage = Math.round((score / questions.length) * 100);
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center"
                >
                    <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-12 h-12 text-indigo-600" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-800 mb-2">Quiz Completed!</h2>

                    <div className="grid grid-cols-3 gap-4 mb-8 mt-6">
                        <div className="p-4 bg-green-50 rounded-xl">
                            <div className="text-2xl font-bold text-green-600">{score}</div>
                            <div className="text-xs text-green-800 uppercase font-semibold">Correct</div>
                        </div>
                        <div className="p-4 bg-red-50 rounded-xl">
                            <div className="text-2xl font-bold text-red-600">{wrong}</div>
                            <div className="text-xs text-red-800 uppercase font-semibold">Wrong</div>
                        </div>
                        <div className="p-4 bg-blue-50 rounded-xl">
                            <div className="text-2xl font-bold text-blue-600">{percentage}%</div>
                            <div className="text-xs text-blue-800 uppercase font-semibold">Score</div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <Button onClick={() => handleRetry(false)} className="w-full" variant="outline">
                            Retry (Same Questions)
                        </Button>
                        <Button onClick={() => handleRetry(true)} className="w-full">
                            Retry (Shuffled)
                        </Button>
                        <Button onClick={() => navigate('/user/dashboard')} variant="ghost" className="w-full">
                            Back to Dashboard
                        </Button>
                    </div>
                </motion.div>
            </div>
        );
    }

    if (!questions || questions.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">No Questions Found</h2>
                    <p className="text-gray-600 mb-6">This quiz has no questions available yet.</p>
                    <Button onClick={() => navigate('/user/dashboard')} className="w-full">
                        Back to Dashboard
                    </Button>
                </div>
            </div>
        );
    }

    const currentQuestion = questions[currentQuestionIndex];

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex justify-between items-center">
                    <div>
                        <h1 className="text-lg font-bold text-gray-800">{quizTitle}</h1>
                        <p className="text-sm text-gray-500">Question {currentQuestionIndex + 1} of {questions.length}</p>
                    </div>
                    <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${timeLeft < 60 ? 'bg-red-100 text-red-600' : 'bg-indigo-50 text-indigo-600'}`}>
                        <Clock size={20} />
                        <span className="font-mono font-bold text-xl">{formatTime(timeLeft)}</span>
                    </div>
                </div>

                {/* Question Card */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentQuestionIndex}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="bg-white rounded-2xl shadow-lg overflow-hidden"
                    >
                        <div className="p-8">
                            <h2 className="text-xl font-semibold text-gray-800 mb-8 leading-relaxed">
                                {currentQuestion.question}
                            </h2>

                            <div className="space-y-4">
                                {currentQuestion.options && (typeof currentQuestion.options === 'string' ? JSON.parse(currentQuestion.options) : currentQuestion.options).map((option: string, index: number) => {
                                    const isSelected = selectedOptions.includes(option);
                                    const correctAnswers = currentQuestion.correctAnswers
                                        ? (typeof currentQuestion.correctAnswers === 'string' ? JSON.parse(currentQuestion.correctAnswers) : currentQuestion.correctAnswers)
                                        : [];
                                    const isCorrect = correctAnswers.length > 0 && correctAnswers.includes(option);

                                    let styleClass = "border-gray-200 hover:border-indigo-300 hover:bg-indigo-50";
                                    if (isAnswered) {
                                        // Only show correct/wrong if we have the answers
                                        if (correctAnswers.length > 0) {
                                            if (isCorrect) styleClass = "border-green-500 bg-green-50 text-green-700";
                                            else if (isSelected) styleClass = "border-red-500 bg-red-50 text-red-700";
                                            else if (isCorrect) styleClass = "border-green-500 bg-green-50 text-green-700";
                                        } else if (isSelected) {
                                            // Just highlight selected if no answers available
                                            styleClass = "border-indigo-500 bg-indigo-50 text-indigo-700";
                                        }
                                    } else if (isSelected) {
                                        styleClass = "border-indigo-500 bg-indigo-50 text-indigo-700";
                                    }

                                    return (
                                        <button
                                            key={index}
                                            onClick={() => handleOptionClick(option)}
                                            disabled={isAnswered}
                                            className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between group ${styleClass}`}
                                        >
                                            <span className="font-medium text-lg flex items-center">
                                                <span className="w-8 h-8 rounded-full bg-white border border-gray-300 flex items-center justify-center mr-4 text-sm font-bold text-gray-500 group-hover:border-indigo-500 group-hover:text-indigo-500">
                                                    {String.fromCharCode(65 + index)}
                                                </span>
                                                {option}
                                            </span>
                                            {isAnswered && isCorrect && <CheckCircle className="w-6 h-6 text-green-500" />}
                                            {isAnswered && isSelected && !isCorrect && <XCircle className="w-6 h-6 text-red-500" />}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="bg-gray-50 px-8 py-6 flex justify-end">
                            <Button
                                onClick={handleNext}
                                disabled={!isAnswered}
                                className={!isAnswered ? 'opacity-50 cursor-not-allowed' : ''}
                            >
                                {currentQuestionIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                                <ArrowRight className="ml-2 w-4 h-4" />
                            </Button>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
