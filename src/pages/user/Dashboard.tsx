import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QuizCard } from '../../components/ui/QuizCard';
import { useQuiz } from '../../context/QuizContext';
import { BookOpen, ArrowRight } from 'lucide-react';
import axios from 'axios';

export default function UserDashboard() {
    const navigate = useNavigate();
    const { quizzes, loading } = useQuiz();
    const [selectedCategory, setSelectedCategory] = useState('All');

    // Extract unique categories from quizzes
    const categories = ['All', ...Array.from(new Set(quizzes.map(q => q.category)))];

    const filteredQuizzes = quizzes.filter(q => {
        const isPublished = q.status === 'published';
        const matchesCategory = selectedCategory === 'All' || q.category === selectedCategory;
        return isPublished && matchesCategory;
    });

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8">

            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Explore Quizzes</h1>
                    <p className="text-slate-600 mt-1">Challenge yourself with our curated collection</p>
                </div>

                {/* Filter Tabs (Dynamic) */}
                <div className="flex space-x-2 overflow-x-auto pb-2 md:pb-0">
                    {categories.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setSelectedCategory(tab)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${selectedCategory === tab
                                ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30'
                                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Quiz Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredQuizzes.length > 0 ? (
                    filteredQuizzes.map((quiz) => (
                        <QuizCard
                            key={quiz.id}
                            {...quiz}
                            onStartQuiz={() => navigate(`/user/quiz/start/${quiz.id}`)}
                        />
                    ))
                ) : (
                    <div className="col-span-full text-center py-12 text-slate-500">
                        {quizzes.length === 0 ? "No quizzes available at the moment." : "No quizzes found in this category."}
                    </div>
                )}
            </div>
        </div>
    );
}
