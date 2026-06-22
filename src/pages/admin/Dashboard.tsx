import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line
} from 'recharts';
import { Users, BookOpen, CheckCircle, TrendingUp, GraduationCap } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Link } from 'react-router-dom';

const data = [
    { name: 'Mon', users: 400, quizzes: 240 },
    { name: 'Tue', users: 300, quizzes: 139 },
    { name: 'Wed', users: 200, quizzes: 980 },
    { name: 'Thu', users: 278, quizzes: 390 },
    { name: 'Fri', users: 189, quizzes: 480 },
    { name: 'Sat', users: 239, quizzes: 380 },
    { name: 'Sun', users: 349, quizzes: 430 },
];

export default function AdminDashboard() {
    const stats = [
        { label: 'Total Users', value: '1,234', icon: Users, change: '+12%', color: 'text-blue-500', bg: 'bg-blue-100' },
        { label: 'Active Quizzes', value: '56', icon: BookOpen, change: '+5%', color: 'text-purple-500', bg: 'bg-purple-100' },
        { label: 'Completions', value: '8,902', icon: CheckCircle, change: '+23%', color: 'text-green-500', bg: 'bg-green-100' },
        { label: 'Avg. Score', value: '78%', icon: TrendingUp, change: '+2%', color: 'text-orange-500', bg: 'bg-orange-100' },
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Dashboard Overview</h1>
                <p className="text-slate-600">Welcome back, Admin. Here's what's happening today.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <Card key={stat.label} className="p-6 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
                            <h3 className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</h3>
                            <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full mt-2 inline-block">
                                {stat.change} from last month
                            </span>
                        </div>
                        <div className={`p-3 rounded-xl ${stat.bg}`}>
                            <stat.icon className={`h-6 w-6 ${stat.color}`} />
                        </div>
                    </Card>
                ))}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Link
                    to="/admin/users"
                    className="p-6 bg-white rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-all group"
                >
                    <div className="h-12 w-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-4 group-hover:scale-110 transition-transform">
                        <Users size={24} />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-1">Users</h3>
                    <p className="text-slate-500 text-sm">Manage students and admins</p>
                </Link>

                <Link
                    to="/admin/teachers"
                    className="p-6 bg-white rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-all group"
                >
                    <div className="h-12 w-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 mb-4 group-hover:scale-110 transition-transform">
                        <GraduationCap size={24} />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-1">Teachers</h3>
                    <p className="text-slate-500 text-sm">Manage teaching staff</p>
                </Link>

                <Link
                    to="/admin/quizzes"
                    className="p-6 bg-white rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-all group"
                >
                    <div className="h-12 w-12 bg-green-50 rounded-xl flex items-center justify-center text-green-600 mb-4 group-hover:scale-110 transition-transform">
                        <BookOpen size={24} />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-1">Quizzes</h3>
                    <p className="text-slate-500 text-sm">Manage quizzes and tests</p>
                </Link>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="p-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-6">User Activity</h3>
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    cursor={{ fill: '#f1f5f9' }}
                                />
                                <Bar dataKey="users" fill="#6366f1" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card className="p-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-6">Quiz Completions</h3>
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Line type="monotone" dataKey="quizzes" stroke="#ec4899" strokeWidth={3} dot={{ fill: '#ec4899', strokeWidth: 2 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>
        </div>
    );
}
