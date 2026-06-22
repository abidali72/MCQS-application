import { useState, useEffect } from 'react';
import { Save, Bell, Moon, User, LogOut, ChevronRight, Shield, Key } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { motion } from 'framer-motion';

interface UserSettingsData {
    emailNotifications: boolean;
}

const DEFAULT_USER_SETTINGS: UserSettingsData = {
    emailNotifications: true,
};

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.1
        }
    }
};

const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: {
            type: "spring",
            stiffness: 300,
            damping: 24
        }
    }
};

const AnimatedToggle = ({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) => (
    <div
        className={`w-14 h-8 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${checked ? 'bg-primary-500' : 'bg-slate-200'}`}
        onClick={() => onChange(!checked)}
    >
        <motion.div
            layout
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className={`bg-white w-6 h-6 rounded-full shadow-md ${checked ? 'ml-auto' : ''}`}
        />
    </div>
);

export default function UserSettings() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [settings, setSettings] = useState<UserSettingsData>(DEFAULT_USER_SETTINGS);
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        const storedSettings = localStorage.getItem('muka_user_settings');
        if (storedSettings) {
            setSettings(JSON.parse(storedSettings));
        }
    }, []);

    const handleChange = (key: keyof UserSettingsData, value: boolean) => {
        setSettings(prev => ({ ...prev, [key]: value }));
        setIsSaved(false);
    };

    const handleSave = () => {
        localStorage.setItem('muka_user_settings', JSON.stringify(settings));
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
    };

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-5xl mx-auto space-y-8 pb-12"
        >
            {/* Header */}
            <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Account Settings</h1>
                    <p className="text-slate-500 mt-1 text-lg">Manage your preferences and security</p>
                </div>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                        onClick={handleSave}
                        size="lg"
                        className={`shadow-xl transition-all duration-300 ${isSaved ? 'bg-green-500 hover:bg-green-600 shadow-green-200' : 'bg-primary-600 hover:bg-primary-700 shadow-primary-200'}`}
                    >
                        <Save size={20} className="mr-2" />
                        {isSaved ? 'Changes Saved' : 'Save Changes'}
                    </Button>
                </motion.div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Profile & Navigation */}
                <div className="space-y-8 lg:col-span-1">
                    {/* Profile Card */}
                    <motion.div variants={itemVariants} className="h-full">
                        <Card className="p-6 h-full bg-white/80 backdrop-blur-xl border-slate-100 shadow-xl hover:shadow-2xl transition-all duration-500">
                            <div className="flex flex-col items-center text-center">
                                <motion.div
                                    whileHover={{ scale: 1.05 }}
                                    className="relative mb-4"
                                >
                                    <div className="h-24 w-24 rounded-full bg-gradient-to-br from-primary-100 to-primary-50 p-1 shadow-inner">
                                        <img
                                            src={user?.avatarUrl || `https://ui-avatars.com/api/?name=${user?.name || 'User'}&background=random`}
                                            alt={user?.name || 'Profile'}
                                            className="h-full w-full rounded-full object-cover border-4 border-white shadow-sm"
                                        />
                                    </div>
                                    <div className="absolute bottom-0 right-0 bg-green-500 h-6 w-6 rounded-full border-4 border-white shadow-sm" />
                                </motion.div>
                                <h2 className="text-xl font-bold text-slate-900">{user?.name}</h2>
                                <p className="text-slate-500 text-sm mb-3">{user?.email}</p>
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-50 text-primary-700 border border-primary-100">
                                    {user?.role === 'admin' ? 'Administrator' : 'Student Account'}
                                </span>
                            </div>
                        </Card>
                    </motion.div>
                </div>

                {/* Right Column: Settings Sections */}
                <div className="space-y-8 lg:col-span-2">
                    {/* Preferences Section */}
                    <motion.div variants={itemVariants}>
                        <Card className="overflow-hidden border-slate-100 shadow-lg bg-white/80 backdrop-blur-sm">
                            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-blue-100 text-blue-600 rounded-xl">
                                        <User size={22} />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900">Preferences</h2>
                                        <p className="text-sm text-slate-500">Customize your experience</p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 space-y-6">
                                <motion.div
                                    className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 hover:border-primary-100 hover:bg-primary-50/30 transition-all duration-300 group"
                                    whileHover={{ x: 4 }}
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="p-2 bg-slate-100 text-slate-500 rounded-lg group-hover:bg-primary-100 group-hover:text-primary-600 transition-colors">
                                            <Bell size={20} />
                                        </div>
                                        <div>
                                            <div className="font-semibold text-slate-900">Email Notifications</div>
                                            <div className="text-sm text-slate-500 mt-0.5">Get updates about your quiz results</div>
                                        </div>
                                    </div>
                                    <AnimatedToggle
                                        checked={settings.emailNotifications}
                                        onChange={(checked) => handleChange('emailNotifications', checked)}
                                    />
                                </motion.div>

                                <motion.div
                                    className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 hover:border-indigo-100 hover:bg-indigo-50/30 transition-all duration-300 group"
                                    whileHover={{ x: 4 }}
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="p-2 bg-slate-100 text-slate-500 rounded-lg group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                                            <Moon size={20} />
                                        </div>
                                        <div>
                                            <div className="font-semibold text-slate-900">Dark Mode</div>
                                            <div className="text-sm text-slate-500 mt-0.5">Easier on the eyes in low light</div>
                                        </div>
                                    </div>
                                    <AnimatedToggle
                                        checked={theme === 'dark'}
                                        onChange={toggleTheme}
                                    />
                                </motion.div>
                            </div>
                        </Card>
                    </motion.div>

                    {/* Security Section */}
                    <motion.div variants={itemVariants}>
                        <Card className="overflow-hidden border-slate-100 shadow-lg bg-white/80 backdrop-blur-sm">
                            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-rose-100 text-rose-600 rounded-xl">
                                        <Shield size={22} />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900">Security</h2>
                                        <p className="text-sm text-slate-500">Protect your account</p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 space-y-6">
                                <motion.div
                                    className="flex items-center justify-between p-4 rounded-2xl border border-slate-100 hover:border-rose-100 hover:bg-rose-50/30 transition-all duration-300 group"
                                    whileHover={{ x: 4 }}
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="p-2 bg-slate-100 text-slate-500 rounded-lg group-hover:bg-rose-100 group-hover:text-rose-600 transition-colors">
                                            <Key size={20} />
                                        </div>
                                        <div>
                                            <div className="font-semibold text-slate-900">Password</div>
                                            <div className="text-sm text-slate-500 mt-0.5">Last changed 3 months ago</div>
                                        </div>
                                    </div>
                                    <Button variant="outline" size="sm" className="hover:bg-white hover:text-rose-600 hover:border-rose-200" disabled>
                                        Change
                                    </Button>
                                </motion.div>

                                <div className="pt-2">
                                    <motion.button
                                        whileHover={{ x: 4, color: '#e11d48' }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={logout}
                                        className="flex items-center w-full p-4 rounded-2xl text-slate-600 hover:bg-rose-50 transition-all duration-300 group"
                                    >
                                        <div className="p-2 bg-slate-100 text-slate-500 rounded-lg group-hover:bg-rose-200 group-hover:text-rose-700 transition-colors mr-4">
                                            <LogOut size={20} />
                                        </div>
                                        <span className="font-semibold flex-1 text-left">Sign Out</span>
                                        <ChevronRight size={18} className="text-slate-400 group-hover:text-rose-500" />
                                    </motion.button>
                                </div>
                            </div>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </motion.div>
    );
}
