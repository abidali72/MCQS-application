import { ArrowLeft, ArrowRight, BookOpen, Clock, PlayCircle, Star, AlertCircle, CheckCircle } from 'lucide-react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { subjectsData } from '../data/subjects';
import { Button } from '../components/ui/Button';
import { useState, useEffect } from 'react';
import axios from 'axios';

export default function SubjectDetails() {
    const { id } = useParams<{ id: string }>();
    const subject = subjectsData[id as keyof typeof subjectsData];
    const [mcqs, setMcqs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (subject) {
            fetchSubjectMCQs();
        }
    }, [id]);

    const fetchSubjectMCQs = async () => {
        setLoading(true);
        try {
            // Mapping ID to the name expected by the admin panel if needed, 
            // but for now we'll use the name from subjectsData
            const res = await axios.get(`http://localhost:5000/api/public/subject-mcqs/${encodeURIComponent(subject.name + ' Mcqs')}`);
            setMcqs(res.data);
        } catch (error) {
            console.error('Error fetching subject MCQs:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!subject) {
        return <Navigate to="/user/dashboard" replace />;
    }

    return (
        <div className="space-y-8 pb-12">
            {/* Header */}
            <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${subject.color} text-white shadow-xl`}>
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full blur-2xl transform -translate-x-1/2 translate-y-1/2" />

                <div className="relative z-10 p-8 md:p-12">
                    <Link to=".." className="inline-flex items-center text-white/80 hover:text-white mb-6 transition-colors">
                        <ArrowLeft className="w-5 h-5 mr-2" />
                        Back to Subjects
                    </Link>

                    <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                        <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-inner">
                            <subject.icon className="w-10 h-10 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold mb-2">{subject.name}</h1>
                            <p className="text-lg text-white/90 max-w-2xl">{subject.description}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                        <BookOpen className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 font-medium">Total Chapters</p>
                        <p className="text-2xl font-bold text-slate-900">{subject.chapters.length}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center text-purple-600">
                        <Star className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 font-medium">Total MCQs</p>
                        <p className="text-2xl font-bold text-slate-900">
                            {loading ? '...' : mcqs.length > 0 ? mcqs.length : subject.chapters.reduce((acc, curr) => acc + curr.mcqCount, 0)}
                        </p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                        <Clock className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 font-medium">Avg. Time</p>
                        <p className="text-2xl font-bold text-slate-900">45 mins</p>
                    </div>
                </div>
            </div>

            {/* Chapters & MCQs Section */}
            <div>
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-900">Available Practice</h2>
                    {!loading && mcqs.length > 0 && (
                        <Link
                            to={`/subject/quiz/${encodeURIComponent(subject.name + ' Mcqs')}`}
                            className="inline-flex items-center px-6 py-3 rounded-xl bg-primary-600 text-white font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-200"
                        >
                            <PlayCircle className="w-5 h-5 mr-2" />
                            Start Full Question Bank
                        </Link>
                    )}
                </div>

                {loading ? (
                    <div className="py-20 text-center">
                        <div className="inline-block w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : mcqs.length > 0 ? (
                    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="p-3 bg-green-50 rounded-2xl">
                                <CheckCircle className="w-6 h-6 text-green-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">Real-time MCQs Available</h3>
                                <p className="text-slate-500 text-sm">We have found {mcqs.length} MCQs uploaded by admins for this subject.</p>
                            </div>
                        </div>
                        <Button
                            onClick={() => window.location.href = `/subject/quiz/${encodeURIComponent(subject.name + ' Mcqs')}`}
                            className="w-full h-14 text-lg font-bold"
                        >
                            Take Practice Quiz
                        </Button>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        <div className="p-8 text-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                            <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-slate-900">No Custom MCQs Yet</h3>
                            <p className="text-slate-500 mb-6">Displaying demo chapters. Admin has not uploaded specific MCQs for this subject yet.</p>
                        </div>
                        {subject.chapters.map((chapter, index) => (
                            <div
                                key={chapter.id}
                                className="group bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all duration-200 flex items-center justify-between"
                            >
                                <div className="flex items-center gap-6">
                                    <span className="w-10 h-10 rounded-full bg-slate-50 text-slate-500 font-bold flex items-center justify-center group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors">
                                        {index + 1}
                                    </span>
                                    <div>
                                        <h3 className="text-lg font-semibold text-slate-900 group-hover:text-primary-600 transition-colors">
                                            {chapter.name}
                                        </h3>
                                        <p className="text-sm text-slate-500">
                                            {chapter.mcqCount} Questions • Beginner to Advanced
                                        </p>
                                    </div>
                                </div>

                                <Link
                                    to={`/demo-mcqs`}
                                    className="flex items-center px-4 py-2 rounded-lg bg-slate-50 text-slate-600 font-medium hover:bg-primary-600 hover:text-white transition-all duration-200"
                                >
                                    <PlayCircle className="w-5 h-5 mr-2" />
                                    Start Demo
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

// Helper icons that might be missing (already imported above)
