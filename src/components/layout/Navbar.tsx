import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { Bell, Search, User, Settings, LogOut, HelpCircle, MessageSquare, AlertTriangle, Shield, Menu, X, ChevronDown, BookOpen } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';
import { NotificationBell } from '../common/NotificationBell';


export function Navbar() {
    const { user, logout } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isSupportOpen, setIsSupportOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSubjectsOpen, setIsSubjectsOpen] = useState(false);
    const [isEntryTestOpen, setIsEntryTestOpen] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');

    useEffect(() => {
        setSearchQuery(searchParams.get('q') || '');
    }, [searchParams]);

    // Close mobile menu when route changes
    useEffect(() => {
        setIsMobileMenuOpen(false);
        setIsSubjectsOpen(false);
        setIsEntryTestOpen(false);
    }, [location.pathname]);

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        const query = e.target.value;
        setSearchQuery(query);

        // If not on dashboard, navigate to dashboard
        if (!location.pathname.includes('/user/dashboard')) {
            navigate(`/user/dashboard?q=${query}`);
        } else {
            // Update params on dashboard
            if (query) {
                setSearchParams({ ...Object.fromEntries(searchParams), q: query });
            } else {
                const newParams = Object.fromEntries(searchParams);
                delete newParams.q;
                setSearchParams(newParams);
            }
        }
    };

    const entryTests = [
        { name: 'MDCAT', path: '/mdcat' },
        { name: 'ECAT', path: '/ecat' },
        { name: 'LATE', path: '/late' },
    ];

    const subjects = [
        { name: 'Biology', path: '/subject/biology' },
        { name: 'Chemistry', path: '/subject/chemistry' },
        { name: 'Physics', path: '/subject/physics' },
        { name: 'Mathematics', path: '/subject/mathematics' },
        { name: 'English', path: '/subject/english' },
        { name: 'Logical Reasoning', path: '/subject/logical-reasoning' },
        { name: 'Computer Science', path: '/subject/computer-science' },
        { name: 'Practice', path: '/user/practice' },
    ];

    return (
        <header className="sticky top-0 z-50 w-full border-b border-white/20 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg shadow-sm transition-all duration-300">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
                {/* Logo */}
                <Link to="/user/dashboard" className="flex items-center space-x-2 shrink-0">
                    <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-lg shadow-md">
                        M
                    </div>
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-600 hidden sm:block">
                        MukaQuiz
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden lg:flex items-center space-x-1">
                    {/* Entry Tests Dropdown */}
                    <div className="relative group">
                        <button className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-all duration-200 group-hover:text-primary-600">
                            Entry Tests
                            <ChevronDown className="ml-1 h-4 w-4 transition-transform duration-200 group-hover:rotate-180" />
                        </button>
                        <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-left z-50">
                            {entryTests.map((test) => (
                                <Link
                                    key={test.name}
                                    to={test.path}
                                    className="block px-4 py-2.5 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                                >
                                    {test.name}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Subjects Dropdown */}
                    <div className="relative group">
                        <button className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 hover:text-primary-600 hover:bg-slate-50 rounded-lg transition-all duration-200 group-hover:text-primary-600">
                            Subjects
                            <ChevronDown className="ml-1 h-4 w-4 transition-transform duration-200 group-hover:rotate-180" />
                        </button>
                        <div className="absolute top-full left-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-left z-50">
                            {subjects.map((subject) => (
                                <Link
                                    key={subject.name}
                                    to={subject.path}
                                    className="block px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-primary-600 transition-colors"
                                >
                                    {subject.name}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* IELTS Link */}
                    <Link
                        to="/user/ielts"
                        className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 hover:text-primary-600 hover:bg-slate-50 rounded-lg transition-all duration-200"
                    >
                        IELTS
                    </Link>

                    {/* Join Class Link */}
                    <Link
                        to="/user/join-class"
                        className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 hover:text-primary-600 hover:bg-slate-50 rounded-lg transition-all duration-200"
                    >
                        Join Class
                    </Link>

                    {/* Courses Link */}
                    <Link
                        to="/user/courses/browse"
                        className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 hover:text-primary-600 hover:bg-slate-50 rounded-lg transition-all duration-200"
                    >
                        Courses
                    </Link>
                    <Link
                        to="/store"
                        className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 hover:text-primary-600 hover:bg-slate-50 rounded-lg transition-all duration-200"
                    >
                        Books
                    </Link>
                    <Link
                        to="/submit-mcqs"
                        className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 hover:text-primary-600 hover:bg-slate-50 rounded-lg transition-all duration-200"
                    >
                        Submit MCQs
                    </Link>
                </nav>


                {/* Search Bar (Desktop) */}
                <div className="hidden md:flex items-center flex-1 max-w-sm mx-4">
                    <div className="relative w-full group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4 group-focus-within:text-primary-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchQuery}
                            onChange={handleSearch}
                            className="w-full h-10 pl-10 pr-4 rounded-full bg-slate-100 border-transparent focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all text-sm outline-none"
                        />
                    </div>
                </div>

                {/* Right Actions */}
                <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
                    {/* Support Menu */}
                    <div className="relative hidden sm:block">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="flex items-center space-x-1 text-slate-600 hover:text-primary-600"
                            onClick={() => setIsSupportOpen(!isSupportOpen)}
                        >
                            <HelpCircle size={18} />
                            <span className="hidden lg:inline">Support</span>
                        </Button>

                        {isSupportOpen && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 py-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                <Link
                                    to="/user/support/contact"
                                    className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-primary-600"
                                    onClick={() => setIsSupportOpen(false)}
                                >
                                    <MessageSquare size={16} className="mr-2" />
                                    Contact Us
                                </Link>
                                <Link
                                    to="/user/support/report"
                                    className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-primary-600"
                                    onClick={() => setIsSupportOpen(false)}
                                >
                                    <AlertTriangle size={16} className="mr-2" />
                                    Report Issue
                                </Link>
                                <Link
                                    to="/user/support/privacy"
                                    className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-primary-600"
                                    onClick={() => setIsSupportOpen(false)}
                                >
                                    <Shield size={16} className="mr-2" />
                                    Privacy Policy
                                </Link>
                            </div>
                        )}
                    </div>

                    <div className="hidden sm:block">
                        <NotificationBell />
                    </div>

                    {/* User Profile / Login Buttons */}
                    <div className="relative hidden sm:block">
                        {user ? (
                            <>
                                <button
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                    className="flex items-center space-x-3 pl-2 border-l border-slate-200 focus:outline-none group"
                                >
                                    <div className="text-right hidden xl:block">
                                        <p className="text-sm font-medium text-slate-900 group-hover:text-primary-600 transition-colors">{user.name}</p>
                                        <p className="text-xs text-slate-500">{user.role === 'admin' ? 'Administrator' : 'Student'}</p>
                                    </div>
                                    <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-primary-400 to-secondary-400 p-0.5 transition-transform group-hover:scale-105">
                                        <div className="h-full w-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                                            <img
                                                src={user.avatarUrl || 'https://placehold.co/100x100'}
                                                alt="Profile"
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                    </div>
                                </button>

                                {/* Dropdown Menu */}
                                {isDropdownOpen && (
                                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-100 py-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                        <div className="px-4 py-3 border-b border-slate-100 xl:hidden">
                                            <p className="text-sm font-medium text-slate-900">{user.name}</p>
                                            <p className="text-xs text-slate-500">{user.role === 'admin' ? 'Administrator' : 'Student'}</p>
                                        </div>
                                        <Link
                                            to="/user/profile"
                                            className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-primary-600"
                                            onClick={() => setIsDropdownOpen(false)}
                                        >
                                            <User size={16} className="mr-2" />
                                            Profile
                                        </Link>
                                        <Link
                                            to="/user/settings"
                                            className="flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-primary-600"
                                            onClick={() => setIsDropdownOpen(false)}
                                        >
                                            <Settings size={16} className="mr-2" />
                                            Settings
                                        </Link>
                                        <div className="h-px bg-slate-100 my-1" />
                                        <button
                                            onClick={() => {
                                                logout();
                                                setIsDropdownOpen(false);
                                            }}
                                            className="flex w-full items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                        >
                                            <LogOut size={16} className="mr-2" />
                                            Sign Out
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="flex items-center space-x-3 pl-2 border-l border-slate-200">
                                <Link to="/login">
                                    <Button variant="ghost" size="sm" className="text-slate-600 hover:text-primary-600">
                                        Log In
                                    </Button>
                                </Link>
                                <Link to="/register">
                                    <Button size="sm" className="bg-primary-600 text-white hover:bg-primary-700 shadow-md shadow-primary-200">
                                        Sign Up
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Menu Toggle */}
                    <button
                        className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div className="lg:hidden absolute top-16 left-0 w-full bg-white border-b border-slate-200 shadow-xl animate-in slide-in-from-top-5 duration-300 z-40 max-h-[calc(100vh-4rem)] overflow-y-auto">
                    <div className="p-4 space-y-4">
                        {/* Mobile Search */}
                        <div className="relative w-full">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                            <input
                                type="text"
                                placeholder="Search..."
                                value={searchQuery}
                                onChange={handleSearch}
                                className="w-full h-10 pl-10 pr-4 rounded-lg bg-slate-100 border-transparent focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all text-sm outline-none"
                            />
                        </div>

                        {/* Mobile Navigation */}
                        <nav className="space-y-1">
                            {/* Mobile Entry Tests */}
                            <div>
                                <button
                                    onClick={() => setIsEntryTestOpen(!isEntryTestOpen)}
                                    className="flex items-center justify-between w-full px-4 py-3 text-sm font-medium text-slate-700 hover:bg-primary-50 hover:text-primary-600 rounded-lg transition-colors"
                                >
                                    Entry Tests
                                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isEntryTestOpen ? 'rotate-180' : ''}`} />
                                </button>
                                {isEntryTestOpen && (
                                    <div className="pl-4 space-y-1 mt-1">
                                        {entryTests.map((test) => (
                                            <Link
                                                key={test.name}
                                                to={test.path}
                                                className="block px-4 py-2 text-sm text-slate-600 hover:text-primary-600 border-l-2 border-slate-100 hover:border-primary-500 transition-colors"
                                            >
                                                {test.name}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Mobile Subjects */}
                            <div>
                                <button
                                    onClick={() => setIsSubjectsOpen(!isSubjectsOpen)}
                                    className="flex items-center justify-between w-full px-4 py-3 text-sm font-medium text-slate-700 hover:bg-primary-50 hover:text-primary-600 rounded-lg transition-colors"
                                >
                                    Subjects
                                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isSubjectsOpen ? 'rotate-180' : ''}`} />
                                </button>
                                {isSubjectsOpen && (
                                    <div className="pl-4 space-y-1 mt-1">
                                        {subjects.map((subject) => (
                                            <Link
                                                key={subject.name}
                                                to={subject.path}
                                                className="block px-4 py-2 text-sm text-slate-600 hover:text-primary-600 border-l-2 border-slate-100 hover:border-primary-500 transition-colors"
                                            >
                                                {subject.name}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </nav>

                        <div className="h-px bg-slate-100 my-2" />

                        <Link
                            to="/user/ielts"
                            className="flex items-center px-4 py-2 text-sm font-medium text-slate-700 hover:bg-primary-50 hover:text-primary-600 rounded-lg transition-colors"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            <BookOpen size={18} className="mr-3" />
                            IELTS Practice
                        </Link>

                        <Link
                            to="/user/join-class"
                            className="flex items-center px-4 py-2 text-sm font-medium text-slate-700 hover:bg-primary-50 hover:text-primary-600 rounded-lg transition-colors"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            <BookOpen size={18} className="mr-3" />
                            Join Class
                        </Link>

                        <Link
                            to="/store"
                            className="flex items-center px-4 py-2 text-sm font-medium text-slate-700 hover:bg-primary-50 hover:text-primary-600 rounded-lg transition-colors"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            <BookOpen size={18} className="mr-3" />
                            Books
                        </Link>


                        <div className="h-px bg-slate-100 my-2" />

                        {/* Mobile User Profile */}
                        <div className="space-y-1">
                            {user ? (
                                <>
                                    <div className="px-4 py-2 flex items-center space-x-3">
                                        <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-primary-400 to-secondary-400 p-0.5">
                                            <div className="h-full w-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                                                <img
                                                    src={user.avatarUrl || 'https://placehold.co/100x100'}
                                                    alt="Profile"
                                                    className="h-full w-full object-cover"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-slate-900">{user.name}</p>
                                            <p className="text-xs text-slate-500">{user.email}</p>
                                        </div>
                                    </div>
                                    <Link
                                        to="/user/profile"
                                        className="flex items-center px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-primary-600 rounded-lg"
                                    >
                                        <User size={18} className="mr-3" />
                                        Profile
                                    </Link>
                                    <Link
                                        to="/user/settings"
                                        className="flex items-center px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-primary-600 rounded-lg"
                                    >
                                        <Settings size={18} className="mr-3" />
                                        Settings
                                    </Link>
                                    <button
                                        onClick={() => logout()}
                                        className="flex w-full items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                                    >
                                        <LogOut size={18} className="mr-3" />
                                        Sign Out
                                    </button>
                                </>
                            ) : (
                                <div className="p-4 space-y-3">
                                    <Link to="/login" className="block w-full">
                                        <Button variant="secondary" className="w-full justify-center">
                                            Log In
                                        </Button>
                                    </Link>
                                    <Link to="/register" className="block w-full">
                                        <Button className="w-full justify-center bg-primary-600 text-white hover:bg-primary-700">
                                            Sign Up
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
