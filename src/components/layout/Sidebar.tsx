import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    BookOpen,
    Users,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight,
    PlusCircle,
    FileText,
    Bell,
    MessageSquare,
    ShoppingBag,
    Tags
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';

export function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);

    const toggleSidebar = () => setCollapsed(!collapsed);

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', href: '/admin/dashboard' },
        { icon: BookOpen, label: 'Quizzes', href: '/admin/quizzes' },
        { icon: BookOpen, label: 'Manage Courses', href: '/admin/courses' },
        { icon: BookOpen, label: 'Manage Books', href: '/admin/books' },
        { icon: Tags, label: 'Manage Categories', href: '/admin/categories' },
        { icon: ShoppingBag, label: 'Manage Orders', href: '/admin/orders' },
        { icon: BookOpen, label: 'Subject MCQs', href: '/admin/subject-mcqs' },
        { icon: FileText, label: 'Review Submissions', href: '/admin/submissions' },
        { icon: PlusCircle, label: 'Add MCQs', href: '/admin/quizzes/add' },
        { icon: Users, label: 'Teachers', href: '/admin/teachers' },
        { icon: FileText, label: 'Teacher Results', href: '/admin/teacher-results' },
        { icon: BookOpen, label: 'Teacher Quiz', href: '/admin/teacher-quiz' },
        { icon: BookOpen, label: 'IELTS Manager', href: '/admin/ielts' },
        { icon: MessageSquare, label: 'Feedback', href: '/admin/feedback' },
        { icon: Bell, label: 'Announcements', href: '/admin/announcements' },
        { icon: Users, label: 'Users', href: '/admin/users' },
        { icon: Settings, label: 'Settings', href: '/admin/settings' },
    ];

    return (
        <aside
            className={cn(
                "fixed left-0 top-0 z-40 h-screen transition-all duration-300 ease-in-out overflow-y-auto overflow-x-hidden",
                "bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-xl",
                collapsed ? "w-20" : "w-64"
            )}
        >
            <div className="flex min-h-full flex-col justify-between p-4">
                <div>
                    {/* Header */}
                    <div className={cn("flex items-center mb-8", collapsed ? "justify-center" : "justify-between px-2")}>
                        {!collapsed && (
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-600">
                                AdminPanel
                            </span>
                        )}
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={toggleSidebar}
                            className={cn("hidden md:flex", collapsed && "mx-auto")}
                        >
                            {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                        </Button>
                    </div>

                    {/* Navigation */}
                    <nav className="space-y-2">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.href}
                                to={item.href}
                                className={({ isActive }) => cn(
                                    "flex items-center rounded-xl px-3 py-2.5 transition-all duration-200 group",
                                    isActive
                                        ? "bg-primary-500/10 text-primary-600 shadow-sm"
                                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                                    collapsed ? "justify-center" : "justify-start"
                                )}
                            >
                                <item.icon size={22} className={cn("transition-colors", collapsed ? "" : "mr-3")} />
                                {!collapsed && <span className="font-medium">{item.label}</span>}

                                {/* Tooltip for collapsed state */}
                                {collapsed && (
                                    <div className="absolute left-full ml-2 hidden rounded-md bg-slate-900 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:block group-hover:opacity-100 whitespace-nowrap z-50">
                                        {item.label}
                                    </div>
                                )}
                            </NavLink>
                        ))}
                    </nav>
                </div>

                {/* Footer */}
                <div>
                    <Button
                        variant="ghost"
                        className={cn(
                            "w-full text-red-500 hover:text-red-600 hover:bg-red-50",
                            collapsed ? "justify-center px-0" : "justify-start"
                        )}
                    >
                        <LogOut size={20} className={cn(collapsed ? "" : "mr-3")} />
                        {!collapsed && <span>Logout</span>}
                    </Button>
                </div>
            </div>
        </aside>
    );
}
