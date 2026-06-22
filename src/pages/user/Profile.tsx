import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Award, Save, X, Camera } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useAuth } from '../../context/AuthContext';
import { useQuiz } from '../../context/QuizContext';
import PerformanceStats from '../../components/user/PerformanceStats';

export default function Profile() {
    const navigate = useNavigate();
    const { user, updateProfile } = useAuth();
    const { results } = useQuiz();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState('');
    const [location, setLocation] = useState('');
    const [phone, setPhone] = useState('');
    const [avatarUrl, setAvatarUrl] = useState('');

    useEffect(() => {
        if (!user) {
            navigate('/register');
            return;
        }
        setName(user.name);
        setLocation(user.location || 'Unknown Location');
        setPhone(user.phone || '');
        setAvatarUrl(user.avatarUrl || '');
    }, [user, navigate]);

    if (!user) return null;

    const handleSave = () => {
        updateProfile({ name, location, phone, avatarUrl });
        setIsEditing(false);
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const totalQuizzes = results.length;

    return (
        <div className="space-y-8">
            {/* Profile Header */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row items-center md:items-start gap-8">
                {/* Avatar Section */}
                <div className="relative group">
                    <div className="h-32 w-32 rounded-full border-4 border-slate-50 shadow-lg overflow-hidden bg-slate-100">
                        <img
                            src={avatarUrl || user.avatarUrl}
                            alt="Profile"
                            className="w-full h-full object-cover"
                        />
                    </div>
                    {isEditing && (
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                            <Camera className="text-white h-8 w-8" />
                        </button>
                    )}
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={handleImageUpload}
                    />
                </div>

                {/* Info Section */}
                <div className="flex-1 text-center md:text-left space-y-4 w-full">
                    <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                        <div className="flex-1 w-full">
                            {isEditing ? (
                                <div className="space-y-4 max-w-md">
                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold text-slate-500 uppercase">Full Name</label>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="block w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
                                            placeholder="Name"
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-xs font-semibold text-slate-500 uppercase">Location</label>
                                            <div className="relative">
                                                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                                                <input
                                                    type="text"
                                                    value={location}
                                                    onChange={(e) => setLocation(e.target.value)}
                                                    className="block w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
                                                    placeholder="Location"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-semibold text-slate-500 uppercase">Phone</label>
                                            <div className="relative">
                                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">📞</span>
                                                <input
                                                    type="text"
                                                    value={phone}
                                                    onChange={(e) => setPhone(e.target.value)}
                                                    className="block w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
                                                    placeholder="Phone"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <h1 className="text-3xl font-bold text-slate-900">{user.name}</h1>
                                    <p className="text-slate-500 font-medium">{user.email}</p>
                                    <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-4 text-slate-600">
                                        <span className="flex items-center text-sm bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                                            <MapPin size={14} className="mr-1.5 text-slate-400" />
                                            {user.location || 'No Location'}
                                        </span>
                                        {user.phone && (
                                            <span className="flex items-center text-sm bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                                                <span className="mr-1.5 text-slate-400">📞</span>
                                                {user.phone}
                                            </span>
                                        )}
                                        <span className="flex items-center text-sm bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                                            <Calendar size={14} className="mr-1.5 text-slate-400" />
                                            Joined {user.joinedAt ? new Date(user.joinedAt).toLocaleDateString() : 'Recently'}
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex-shrink-0">
                            {isEditing ? (
                                <div className="flex space-x-2">
                                    <Button variant="ghost" className="text-slate-500 hover:text-slate-700 hover:bg-slate-100" onClick={() => setIsEditing(false)}>
                                        <X size={18} className="mr-2" /> Cancel
                                    </Button>
                                    <Button className="shadow-lg bg-primary-600 hover:bg-primary-700 text-white" onClick={handleSave}>
                                        <Save size={18} className="mr-2" /> Save Changes
                                    </Button>
                                </div>
                            ) : (
                                <Button variant="outline" className="border-slate-200 hover:bg-slate-50 text-slate-700" onClick={() => setIsEditing(true)}>
                                    Edit Profile
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-12 md:pt-0">
                {/* Left Column: Stats & Badges */}
                <div className="lg:col-span-2 space-y-8">
                    <PerformanceStats />

                    {/* Quiz History */}
                    <Card className="p-6 border-slate-100 shadow-sm">
                        <h3 className="text-lg font-bold text-slate-900 mb-6">Recent Activity</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                        <th className="py-3 px-2">Subject / Quiz</th>
                                        <th className="py-3 px-2">Score</th>
                                        <th className="py-3 px-2">Accuracy</th>
                                        <th className="py-3 px-2">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm text-slate-600">
                                    {results.length > 0 ? (
                                        results.slice().reverse().slice(0, 5).map((attempt) => (
                                            <tr key={attempt.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                                                <td className="py-3 px-2">
                                                    <div className="font-medium text-slate-900">{attempt.subject}</div>
                                                    <div className="text-xs text-slate-400">{attempt.chapter}</div>
                                                </td>
                                                <td className="py-3 px-2 font-medium">
                                                    <span className={attempt.score > (attempt.totalQuestions * 0.7) ? 'text-green-600' : 'text-orange-600'}>
                                                        {attempt.score}/{attempt.totalQuestions}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-2">
                                                    {attempt.totalQuestions > 0 ? Math.round((attempt.score / attempt.totalQuestions) * 100) : 0}%
                                                </td>
                                                <td className="py-3 px-2 text-slate-400">
                                                    {new Date(attempt.createdAt).toLocaleDateString()}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4} className="py-8 text-center text-slate-400">
                                                No quizzes taken yet.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>

                {/* Right Column: Badges & Achievements */}
                <div className="space-y-8">
                    <Card className="p-6 shadow-md border-slate-100">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-slate-900 flex items-center">
                                <Award className="h-5 w-5 text-primary-500 mr-2" />
                                Earned Badges
                            </h3>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div key={i} className="flex flex-col items-center group cursor-pointer p-2 rounded-lg hover:bg-slate-50 transition-colors">
                                    <div className="h-14 w-14 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-2 group-hover:from-primary-100 group-hover:to-secondary-100 transition-colors shadow-sm">
                                        <Award className={`h-7 w-7 ${i <= Math.floor(totalQuizzes / 2) ? 'text-yellow-500' : 'text-slate-300'}`} />
                                    </div>
                                    <span className="text-[10px] text-center text-slate-600 font-medium uppercase tracking-tight">
                                        {i <= Math.floor(totalQuizzes / 2) ? 'Unlocked' : 'Locked'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </Card>

                    <Card className="p-6 bg-gradient-to-br from-primary-600 to-secondary-600 text-white border-none shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                        <div className="relative z-10">
                            <h3 className="text-lg font-bold mb-2">Weekly Challenge</h3>
                            <p className="text-primary-100 text-sm mb-4">Complete 3 quizzes with &gt;80% accuracy to unlock the 'Speedster' badge.</p>
                            <div className="w-full bg-black/20 rounded-full h-2 mb-2">
                                <div className="bg-white rounded-full h-2" style={{ width: `${Math.min((totalQuizzes / 3) * 100, 100)}%` }} />
                            </div>
                            <div className="flex justify-between text-xs text-primary-100 font-medium">
                                <span>{Math.min(totalQuizzes, 3)}/3 Completed</span>
                                <span>2 Days Left</span>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
