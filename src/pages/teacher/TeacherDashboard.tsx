import { useState, useEffect } from 'react';
import { Users, FileText, CheckCircle, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const TeacherDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        students: 0,
        quizzes: 0,
        attempts: 0,
        avgScore: 0,
    });

    useEffect(() => {
        // Fetch stats logic here (mocked for now or implement API)
        // For now, we'll just show placeholders or fetch if endpoints exist
    }, []);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user?.name}!</h1>
                <p className="text-slate-600">Here's what's happening with your students today.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                            <Users size={24} />
                        </div>
                        <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                            Active
                        </span>
                    </div>
                    <h3 className="text-3xl font-bold text-slate-900">{stats.students}</h3>
                    <p className="text-sm text-slate-500 mt-1">Total Students</p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                            <FileText size={24} />
                        </div>
                    </div>
                    <h3 className="text-3xl font-bold text-slate-900">{stats.quizzes}</h3>
                    <p className="text-sm text-slate-500 mt-1">Active Quizzes</p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-green-50 text-green-600 rounded-xl">
                            <CheckCircle size={24} />
                        </div>
                    </div>
                    <h3 className="text-3xl font-bold text-slate-900">{stats.attempts}</h3>
                    <p className="text-sm text-slate-500 mt-1">Quiz Attempts</p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-orange-50 text-orange-600 rounded-xl">
                            <Clock size={24} />
                        </div>
                    </div>
                    <h3 className="text-3xl font-bold text-slate-900">{stats.avgScore}%</h3>
                    <p className="text-sm text-slate-500 mt-1">Average Score</p>
                </div>
            </div>

            {/* Recent Activity or Quick Actions could go here */}
        </div>
    );
};

export default TeacherDashboard;
