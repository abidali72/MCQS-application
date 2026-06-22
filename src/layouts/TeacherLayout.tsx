import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, ClipboardList, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const TeacherLayout = () => {
    const { logout, user } = useAuth();
    const location = useLocation();

    const isActive = (path: string) => location.pathname === path;

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-slate-200 fixed h-full z-10 hidden md:block">
                <div className="p-6 border-b border-slate-100">
                    <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold">
                            T
                        </div>
                        <span className="text-lg font-bold text-slate-900">Teacher Panel</span>
                    </div>
                </div>

                <nav className="p-4 space-y-1">
                    <Link
                        to="/teacher/dashboard"
                        className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${isActive('/teacher/dashboard')
                                ? 'bg-primary-50 text-primary-600 font-medium'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                    >
                        <LayoutDashboard size={20} />
                        <span>Dashboard</span>
                    </Link>

                    <Link
                        to="/teacher/students"
                        className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${isActive('/teacher/students')
                                ? 'bg-primary-50 text-primary-600 font-medium'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                    >
                        <Users size={20} />
                        <span>Students</span>
                    </Link>

                    <Link
                        to="/teacher/tests"
                        className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${isActive('/teacher/tests')
                                ? 'bg-primary-50 text-primary-600 font-medium'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                    >
                        <FileText size={20} />
                        <span>My Quizzes</span>
                    </Link>

                    <Link
                        to="/teacher/quiz-results"
                        className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${isActive('/teacher/quiz-results')
                                ? 'bg-primary-50 text-primary-600 font-medium'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                    >
                        <ClipboardList size={20} />
                        <span>Results</span>
                    </Link>
                </nav>

                <div className="absolute bottom-0 w-full p-4 border-t border-slate-100">
                    <div className="flex items-center space-x-3 px-4 py-3 mb-2">
                        <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center">
                            <span className="text-sm font-medium text-slate-600">
                                {user?.name?.charAt(0) || 'T'}
                            </span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">{user?.name}</p>
                            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className="flex items-center space-x-3 px-4 py-2 w-full text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
                    >
                        <LogOut size={18} />
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 md:ml-64 min-h-screen">
                <div className="p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default TeacherLayout;
