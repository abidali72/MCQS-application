import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, BookOpen, Clock, BarChart3, Play } from 'lucide-react';
import { useQuiz } from '../../context/QuizContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

export default function QuizList() {
    const navigate = useNavigate();
    const { quizzes, loading } = useQuiz();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedDifficulty, setSelectedDifficulty] = useState('All');

    // Extract unique categories from quizzes
    const categories = ['All', ...new Set(quizzes.map(q => q.category))];
    const difficulties = ['All', 'Easy', 'Medium', 'Hard'];

    // Filter quizzes based on search and filters
    const filteredQuizzes = quizzes.filter(quiz => {
        const matchesSearch = quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            quiz.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || quiz.category === selectedCategory;
        const matchesDifficulty = selectedDifficulty === 'All' ||
            quiz.difficulty.toLowerCase() === selectedDifficulty.toLowerCase();

        return matchesSearch && matchesCategory && matchesDifficulty && quiz.status === 'published';
    });

    const handleQuizClick = (quizId: string | number) => {
        navigate(`/user/quiz/start/${quizId}`);
    };

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty.toLowerCase()) {
            case 'easy': return 'bg-green-100 text-green-700 border-green-200';
            case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            case 'hard': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="text-center space-y-4">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-flex items-center justify-center p-3 bg-indigo-100 rounded-2xl mb-4"
                    >
                        <BookOpen className="w-8 h-8 text-indigo-600" />
                    </motion.div>
                    <h1 className="text-4xl font-bold text-slate-900">Browse Quizzes</h1>
                    <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                        Explore our collection of quizzes. Test your knowledge and track your progress.
                    </p>
                </div>

                {/* Search and Filters */}
                <Card className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Search */}
                        <div className="relative md:col-span-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                            <input
                                type="text"
                                placeholder="Search quizzes..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
                            />
                        </div>

                        {/* Category Filter */}
                        <div className="relative">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none appearance-none cursor-pointer"
                            >
                                {categories.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>

                        {/* Difficulty Filter */}
                        <div className="relative">
                            <BarChart3 className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
                            <select
                                value={selectedDifficulty}
                                onChange={(e) => setSelectedDifficulty(e.target.value)}
                                className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none appearance-none cursor-pointer"
                            >
                                {difficulties.map(diff => (
                                    <option key={diff} value={diff}>{diff}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </Card>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-12">
                        <div className="inline-block w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                        <p className="mt-4 text-slate-600">Loading quizzes...</p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && filteredQuizzes.length === 0 && (
                    <Card className="p-12 text-center">
                        <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-slate-900 mb-2">No quizzes found</h3>
                        <p className="text-slate-600">
                            {searchQuery || selectedCategory !== 'All' || selectedDifficulty !== 'All'
                                ? 'Try adjusting your filters or search query.'
                                : 'Check back later for new quizzes!'}
                        </p>
                    </Card>
                )}

                {/* Quiz Grid */}
                {!loading && filteredQuizzes.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredQuizzes.map((quiz, index) => (
                            <motion.div
                                key={quiz.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Card className="group hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer h-full flex flex-col">
                                    {/* Quiz Thumbnail */}
                                    <div
                                        className="relative h-48 bg-gradient-to-br from-indigo-500 to-purple-600 overflow-hidden"
                                        onClick={() => handleQuizClick(quiz.id)}
                                    >
                                        {quiz.thumbnailUrl && quiz.thumbnailUrl.startsWith('http') && !quiz.thumbnailUrl.includes('placehold') ? (
                                            <img
                                                src={quiz.thumbnailUrl}
                                                alt={quiz.title}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <BookOpen className="w-16 h-16 text-white/30" />
                                            </div>
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>

                                        {/* Difficulty Badge */}
                                        <div className="absolute top-3 right-3">
                                            <Badge className={`${getDifficultyColor(quiz.difficulty)} font-semibold`}>
                                                {quiz.difficulty}
                                            </Badge>
                                        </div>
                                    </div>

                                    {/* Quiz Info */}
                                    <div className="p-5 flex-1 flex flex-col" onClick={() => handleQuizClick(quiz.id)}>
                                        <div className="mb-3">
                                            <Badge variant="secondary" className="mb-2">
                                                {quiz.category}
                                            </Badge>
                                            <h3 className="text-xl font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                                                {quiz.title}
                                            </h3>
                                            <p className="text-slate-600 text-sm line-clamp-2">
                                                {quiz.description}
                                            </p>
                                        </div>

                                        {/* Quiz Stats */}
                                        <div className="flex items-center gap-4 text-sm text-slate-500 mb-4 mt-auto">
                                            <div className="flex items-center gap-1">
                                                <BookOpen size={16} />
                                                <span>{quiz.stats.questions} questions</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Clock size={16} />
                                                <span>{quiz.stats.timeMinutes} mins</span>
                                            </div>
                                        </div>

                                        {/* Author */}
                                        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                                            <div className="flex items-center gap-2">
                                                <img
                                                    src={quiz.author.avatarUrl}
                                                    alt={quiz.author.name}
                                                    className="w-6 h-6 rounded-full"
                                                />
                                                <span className="text-sm text-slate-600">{quiz.author.name}</span>
                                            </div>
                                            <Button
                                                size="sm"
                                                className="bg-indigo-600 hover:bg-indigo-700"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleQuizClick(quiz.id);
                                                }}
                                            >
                                                <Play size={14} className="mr-1" />
                                                Start
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                )}

                {/* Results Count */}
                {!loading && filteredQuizzes.length > 0 && (
                    <p className="text-center text-slate-600">
                        Showing {filteredQuizzes.length} {filteredQuizzes.length === 1 ? 'quiz' : 'quizzes'}
                    </p>
                )}
            </div>
        </div>
    );
}
