import { useMemo } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Card } from '../../components/ui/Card';
import { useQuiz } from '../../context/QuizContext';
import { TrendingUp, Clock, Target, Award } from 'lucide-react';

export default function PerformanceStats() {
    const { results } = useQuiz();

    const stats = useMemo(() => {
        if (results.length === 0) return null;

        const totalQuizzes = results.length;
        const totalScore = results.reduce((acc, curr) => acc + curr.score, 0);
        const totalQuestions = results.reduce((acc, curr) => acc + curr.totalQuestions, 0);
        const averageAccuracy = Math.round((totalScore / totalQuestions) * 100);

        // Calculate average time if available
        const totalTime = results.reduce((acc, curr) => acc + (curr.timeTaken || 0), 0);
        const averageTime = totalTime > 0 ? Math.round(totalTime / totalQuizzes) : 0;

        // Highest score
        const highestScore = Math.max(...results.map(r => (r.score / r.totalQuestions) * 100));

        return {
            totalQuizzes,
            averageAccuracy,
            averageTime,
            highestScore: Math.round(highestScore)
        };
    }, [results]);

    const chartData = useMemo(() => {
        return results.map((r, index) => ({
            name: `Quiz ${index + 1}`,
            score: Math.round((r.score / r.totalQuestions) * 100),
            date: new Date(r.createdAt).toLocaleDateString()
        })).slice(-10); // Last 10 quizzes
    }, [results]);

    if (!stats) return (
        <Card className="p-8 text-center text-slate-500">
            No quiz history available yet. Take a quiz to see your stats!
        </Card>
    );

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="p-4 border-slate-100 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                            <Target size={20} />
                        </div>
                        <span className="text-xs font-bold text-slate-500 uppercase">Accuracy</span>
                    </div>
                    <div className="text-2xl font-bold text-slate-900">{stats.averageAccuracy}%</div>
                </Card>
                <Card className="p-4 border-slate-100 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-green-50 rounded-lg text-green-600">
                            <Award size={20} />
                        </div>
                        <span className="text-xs font-bold text-slate-500 uppercase">Best Score</span>
                    </div>
                    <div className="text-2xl font-bold text-slate-900">{stats.highestScore}%</div>
                </Card>
                <Card className="p-4 border-slate-100 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                            <TrendingUp size={20} />
                        </div>
                        <span className="text-xs font-bold text-slate-500 uppercase">Total Quizzes</span>
                    </div>
                    <div className="text-2xl font-bold text-slate-900">{stats.totalQuizzes}</div>
                </Card>
                <Card className="p-4 border-slate-100 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
                            <Clock size={20} />
                        </div>
                        <span className="text-xs font-bold text-slate-500 uppercase">Avg Time</span>
                    </div>
                    <div className="text-2xl font-bold text-slate-900">{stats.averageTime}s</div>
                </Card>
            </div>

            <Card className="p-6 border-slate-100 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-6">Performance Trend</h3>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#94a3b8', fontSize: 12 }}
                                dy={10}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#94a3b8', fontSize: 12 }}
                            />
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                            <Area
                                type="monotone"
                                dataKey="score"
                                stroke="#6366f1"
                                strokeWidth={3}
                                fillOpacity={1}
                                fill="url(#colorScore)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </Card>
        </div>
    );
}
