import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

export interface Question {
    id: number;
    question: string;
    options: string[];
    correctAnswers?: string[];
    timeLimit?: number;
    image?: string | null;
    correct?: number; // For admin editor compatibility
    text?: string; // For admin editor compatibility
}

export interface Quiz {
    id: string | number;
    title: string;
    description: string;
    thumbnailUrl: string;
    author: {
        name: string;
        avatarUrl: string;
    };
    stats: {
        questions: number;
        timeMinutes: number;
        plays: number;
    };
    difficulty: 'Easy' | 'Medium' | 'Hard';
    category: string;
    status: 'published' | 'draft';
    visibility: boolean;
    publishedAt?: string;
    questions?: Question[];
}

export interface QuizResult {
    id: number;
    quizId: string | number | null;
    subject: string;
    chapter: string;
    score: number;
    totalQuestions: number;
    correctCount: number;
    wrongCount: number;
    timeTaken: number;
    createdAt: string;
}

interface QuizContextType {
    quizzes: Quiz[];
    results: QuizResult[];
    loading: boolean;
    refreshHistory: () => Promise<void>;
    addQuiz: (quiz: Quiz) => Promise<void>;
    updateQuiz: (quiz: Quiz) => Promise<void>;
    deleteQuiz: (id: string | number) => Promise<void>;
    getQuiz: (id: string | number) => Quiz | undefined;
}

const QuizContext = createContext<QuizContextType | undefined>(undefined);

export function QuizProvider({ children }: { children: React.ReactNode }) {
    const [quizzes, setQuizzes] = useState<Quiz[]>([]);
    const [results, setResults] = useState<QuizResult[]>([]);
    const [loading, setLoading] = useState(true);

    const getToken = () => {
        const storedUser = localStorage.getItem('muka_user');
        return storedUser ? JSON.parse(storedUser).token : null;
    };

    const fetchHistory = useCallback(async () => {
        try {
            const token = getToken();
            if (!token) return;

            const res = await axios.get('http://localhost:5000/api/user/history', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setResults(res.data);
        } catch (error) {
            console.error('Error fetching history:', error);
        }
    }, []);

    const fetchQuizzes = useCallback(async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/public/quizzes');

            if (!Array.isArray(res.data)) {
                console.error('Quizzes data is not an array:', res.data);
                setQuizzes([]);
                return;
            }

            // Transform data to match Quiz interface if needed
            const transformedQuizzes = res.data.map((q: any) => ({
                id: q.id,
                title: q.title,
                description: q.description || 'No description available',
                thumbnailUrl: q.thumbnailUrl || 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=1000',
                author: {
                    name: q.User?.name || 'Unknown',
                    avatarUrl: `https://ui-avatars.com/api/?name=${q.User?.name || 'Unknown'}&background=random`
                },
                stats: {
                    questions: q.numberQuestions || 0,
                    timeMinutes: q.timeLimit || 0,
                    plays: 0 // Need to implement plays tracking
                },
                difficulty: q.difficulty,
                category: q.Category?.name || 'General',
                status: q.status || 'published',
                visibility: q.visibility !== undefined ? q.visibility : true,
                questions: q.questions // Store question IDs or objects
            }));
            setQuizzes(transformedQuizzes);
        } catch (error) {
            console.error('Error fetching quizzes:', error);
        }
    }, []);

    useEffect(() => {
        // Fetch initial data
        Promise.all([fetchHistory(), fetchQuizzes()]).finally(() => setLoading(false));
    }, [fetchHistory, fetchQuizzes]);

    const addQuiz = async (quiz: Quiz) => {
        try {
            const token = getToken();
            if (!token) {
                throw new Error('No authentication token found');
            }

            // Transform quiz data to backend format
            const quizPayload = {
                title: quiz.title,
                description: quiz.description,
                thumbnailUrl: quiz.thumbnailUrl,
                categoryId: parseInt(quiz.category), // Send as categoryId (integer)
                difficulty: quiz.difficulty.toLowerCase(),
                numberQuestions: quiz.stats.questions,
                timeLimit: quiz.stats.timeMinutes,
                questions: quiz.questions || [],
                shuffleQuestions: true,
                shuffleOptions: true,
                status: quiz.status || 'published',
                visibility: quiz.visibility !== undefined ? quiz.visibility : true
            };

            await axios.post('http://localhost:5000/api/admin/quizzes', quizPayload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Refetch to get updated list with the new quiz
            await fetchQuizzes();
        } catch (error: any) {
            console.error('Error adding quiz:', error);
            throw new Error(error.response?.data?.message || 'Failed to create quiz');
        }
    };

    const updateQuiz = async (quiz: Quiz) => {
        try {
            const token = getToken();
            if (!token) {
                throw new Error('No authentication token found');
            }

            // Transform quiz data to backend format
            const quizPayload = {
                title: quiz.title,
                description: quiz.description,
                thumbnailUrl: quiz.thumbnailUrl,
                categoryId: parseInt(quiz.category), // Send as categoryId (integer)
                difficulty: quiz.difficulty.toLowerCase(),
                numberQuestions: quiz.stats.questions,
                timeLimit: quiz.stats.timeMinutes,
                questions: quiz.questions || [],
                shuffleQuestions: true,
                shuffleOptions: true,
                status: quiz.status || 'published',
                visibility: quiz.visibility !== undefined ? quiz.visibility : true
            };

            await axios.put(`http://localhost:5000/api/admin/quizzes/${quiz.id}`, quizPayload, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Refetch to get updated list
            await fetchQuizzes();
        } catch (error: any) {
            console.error('Error updating quiz:', error);
            throw new Error(error.response?.data?.message || 'Failed to update quiz');
        }
    };

    const deleteQuiz = async (id: string | number) => {
        try {
            const token = getToken();
            if (!token) {
                throw new Error('No authentication token found');
            }

            await axios.delete(`http://localhost:5000/api/admin/quizzes/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Refetch to get updated list
            await fetchQuizzes();
        } catch (error: any) {
            console.error('Error deleting quiz:', error);
            throw new Error(error.response?.data?.message || 'Failed to delete quiz');
        }
    };

    const getQuiz = (id: string | number) => {
        return quizzes.find(q => q.id.toString() === id.toString());
    };

    return (
        <QuizContext.Provider value={{
            quizzes,
            results,
            loading,
            refreshHistory: fetchHistory,
            addQuiz,
            updateQuiz,
            deleteQuiz,
            getQuiz
        }}>
            {children}
        </QuizContext.Provider>
    );
}

export function useQuiz() {
    const context = useContext(QuizContext);
    if (context === undefined) {
        throw new Error('useQuiz must be used within a QuizProvider');
    }
    return context;
}
