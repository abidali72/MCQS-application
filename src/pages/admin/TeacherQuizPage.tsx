import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import '../../styles/TeacherQuizPage.css';

interface ClassItem {
    id: number;
    name: string;
    code: string;
}

interface QuizQuestion {
    id: number;
    questionText: string;
    options: string[]; // JSON array from DB
    // correctAnswer hidden
}

const TeacherQuizPage = () => {
    const { user } = useAuth();
    const token = user?.token;
    const navigate = useNavigate();
    const location = useLocation();

    const [classes, setClasses] = useState<ClassItem[]>([]);
    const [selectedClass, setSelectedClass] = useState('');
    const [loadingClasses, setLoadingClasses] = useState(true);

    const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [quizLoading, setQuizLoading] = useState(false);
    const [quizSubmitted, setQuizSubmitted] = useState(false);
    const [score, setScore] = useState<number | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchClasses();
        // Check for classCode passed from Dashboard
        const stateClassCode = location.state?.classCode;
        if (stateClassCode) {
            setSelectedClass(stateClassCode);
            fetchQuiz(stateClassCode);
        }
    }, []);

    const fetchClasses = async () => {
        try {
            // Use user token (admin or student)
            if (!token) {
                setLoadingClasses(false);
                return;
            }
            // Use token for auth
            const response = await axios.get('http://localhost:5000/api/admin/get-classes', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setClasses(response.data);
            setLoadingClasses(false);
        } catch (err: any) {
            console.error('Error fetching classes (might be student):', err);
            // Don't show error, just allow manual entry
            setLoadingClasses(false);
        }
    };

    const handleClassChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        const code = e.target.value;
        setSelectedClass(code);
        if (code) {
            fetchQuiz(code);
        } else {
            setQuizQuestions([]);
        }
    };

    const handleManualClassSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedClass) {
            fetchQuiz(selectedClass);
        }
    };

    const fetchQuiz = async (classCode: string) => {
        setQuizLoading(true);
        setQuizSubmitted(false);
        setScore(null);
        setAnswers({});
        setCurrentQuestionIndex(0);
        try {
            if (!token) {
                setError('Please login to take the quiz');
                setQuizLoading(false);
                return;
            }

            const response = await axios.get(`http://localhost:5000/api/teachers/get-quiz/${classCode}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Parse options if they are strings
            const parsedQuestions = response.data.map((q: any) => ({
                ...q,
                options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options
            }));

            setQuizQuestions(parsedQuestions);
            setQuizLoading(false);
            if (parsedQuestions.length === 0) {
                setError('No questions found for this class code.');
            } else {
                setError('');
            }
        } catch (err: any) {
            console.error(err);
            setError('Failed to fetch quiz. Please check the Class Code.');
            setQuizLoading(false);
        }
    };

    const handleOptionSelect = (option: string) => {
        if (quizSubmitted) return;
        setAnswers(prev => ({
            ...prev,
            [quizQuestions[currentQuestionIndex].id]: option
        }));
    };

    const handleNext = () => {
        if (currentQuestionIndex < quizQuestions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        }
    };

    const handlePrev = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1);
        }
    };

    const handleSubmit = async () => {
        if (!window.confirm('Are you sure you want to submit?')) return;

        try {
            const response = await axios.post('http://localhost:5000/api/teachers/submit-quiz', {
                classCode: selectedClass,
                answers
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setScore(response.data.score);
            setQuizSubmitted(true);
            alert(`Quiz Submitted! Score: ${response.data.score}`);
        } catch (err: any) {
            console.error(err);
            setError('Failed to submit quiz');
        }
    };

    if (loadingClasses) return <div>Loading...</div>;

    return (
        <div className="teacher-quiz-container p-4 max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold mb-4">Class Quiz</h1>

            {error && <div className="p-4 mb-4 bg-red-100 text-red-700 rounded-lg">{error}</div>}

            <div className="class-selector mb-6 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <label className="block text-sm font-medium text-gray-700 mb-2">Enter or Select Class Code:</label>

                {classes.length > 0 ? (
                    <select value={selectedClass} onChange={handleClassChange} className="w-full px-4 py-2 border rounded-lg">
                        <option value="">-- Select a Class --</option>
                        {classes.map(cls => (
                            <option key={cls.id} value={cls.code}>
                                {cls.name} ({cls.code})
                            </option>
                        ))}
                    </select>
                ) : (
                    <form onSubmit={handleManualClassSubmit} className="flex gap-2">
                        <input
                            type="text"
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                            placeholder="e.g. CLASS-101"
                            className="flex-1 px-4 py-2 border rounded-lg"
                        />
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">
                            Load Quiz
                        </button>
                    </form>
                )}
            </div>

            {quizLoading && <div>Loading Quiz...</div>}

            {!quizLoading && quizQuestions.length > 0 && (
                <div className="quiz-interface">
                    <div className="quiz-header">
                        <span>Question {currentQuestionIndex + 1} of {quizQuestions.length}</span>
                        {/* Progress Bar could go here */}
                    </div>

                    <div className="question-card">
                        <h3>{quizQuestions[currentQuestionIndex].questionText}</h3>
                        <div className="options-grid">
                            {quizQuestions[currentQuestionIndex].options.map((option, idx) => (
                                <button
                                    key={idx}
                                    className={`option-btn ${answers[quizQuestions[currentQuestionIndex].id] === option ? 'selected' : ''} ${quizSubmitted ? 'disabled' : ''}`}
                                    onClick={() => handleOptionSelect(option)}
                                    disabled={quizSubmitted}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="navigation-buttons">
                        <button onClick={handlePrev} disabled={currentQuestionIndex === 0} className="nav-btn">Previous</button>

                        {currentQuestionIndex === quizQuestions.length - 1 ? (
                            !quizSubmitted && <button onClick={handleSubmit} className="submit-btn">Submit Quiz</button>
                        ) : (
                            <button onClick={handleNext} className="nav-btn">Next</button>
                        )}
                    </div>

                    {quizSubmitted && (
                        <div className="result-card">
                            <h2>Quiz Completed!</h2>
                            <p>Your Score: {score} / {quizQuestions.length}</p>
                        </div>
                    )}
                </div>
            )}

            {!quizLoading && selectedClass && quizQuestions.length === 0 && (
                <p>No questions found for this class.</p>
            )}
        </div>
    );
};

export default TeacherQuizPage;
