import { ArrowRight, BookOpen, Brain, Calculator, Dna, FlaskConical, Microscope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export default function MDCAT() {
    const subjects = [
        {
            id: 'biology',
            name: 'Biology',
            icon: Dna,
            color: 'from-green-500 to-emerald-500',
            description: 'Cell biology, genetics, evolution, and more.',
            questionCount: 1500
        },
        {
            id: 'chemistry',
            name: 'Chemistry',
            icon: FlaskConical,
            color: 'from-blue-500 to-cyan-500',
            description: 'Organic, inorganic, and physical chemistry concepts.',
            questionCount: 1200
        },
        {
            id: 'physics',
            name: 'Physics',
            icon: Calculator, // Using Calculator as a proxy for Physics/Math related
            color: 'from-purple-500 to-indigo-500',
            description: 'Mechanics, thermodynamics, electricity, and magnetism.',
            questionCount: 1000
        },
        {
            id: 'english',
            name: 'English',
            icon: BookOpen,
            color: 'from-orange-500 to-red-500',
            description: 'Grammar, vocabulary, and comprehension skills.',
            questionCount: 800
        },
        {
            id: 'logical-reasoning',
            name: 'Logical Reasoning',
            icon: Brain,
            color: 'from-pink-500 to-rose-500',
            description: 'Critical thinking and analytical problem solving.',
            questionCount: 500
        }
    ];

    return (
        <div className="space-y-12 pb-12">
            {/* Hero Section */}
            <section className="relative py-20 overflow-hidden rounded-3xl bg-gradient-to-br from-primary-900 to-primary-800 text-white shadow-2xl">
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                    <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-white/5 blur-3xl" />
                    <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] rounded-full bg-secondary-500/10 blur-3xl" />
                </div>

                <div className="container mx-auto px-6 relative z-10 text-center">
                    <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-primary-200">
                        Ace Your MDCAT Exam
                    </h1>
                    <p className="text-lg md:text-xl text-primary-100 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Comprehensive preparation material, practice quizzes, and mock exams designed to help you secure your medical seat.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Button size="lg" className="bg-white text-primary-900 hover:bg-primary-50 border-none shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                            Start Practicing
                            <ArrowRight className="ml-2 h-5 w-5" />
                        </Button>
                        <Button variant="outline" size="lg" className="border-white/30 text-white hover:bg-white/10 backdrop-blur-sm">
                            View Syllabus
                        </Button>
                    </div>
                </div>
            </section>

            {/* Subjects Grid */}
            <section className="container mx-auto px-4">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-3xl font-bold text-slate-900">Study by Subject</h2>
                    <Link to="/courses" className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1 group">
                        View all courses
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {subjects.map((subject) => (
                        <Link
                            key={subject.id}
                            to={`/subject/${subject.id}`}
                            className="group relative bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl border border-slate-100 transition-all duration-300 transform hover:-translate-y-1 overflow-hidden"
                        >
                            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${subject.color} opacity-5 rounded-bl-full transition-opacity group-hover:opacity-10`} />

                            <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${subject.color} flex items-center justify-center text-white mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                                <subject.icon className="h-7 w-7" />
                            </div>

                            <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-primary-600 transition-colors">
                                {subject.name}
                            </h3>

                            <p className="text-slate-600 mb-6 line-clamp-2">
                                {subject.description}
                            </p>

                            <div className="flex items-center justify-between mt-auto">
                                <span className="text-sm font-medium text-slate-500 bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                                    {subject.questionCount}+ MCQs
                                </span>
                                <span className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors">
                                    <ArrowRight className="h-4 w-4" />
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Features Section */}
            <section className="bg-slate-50 rounded-3xl p-12 border border-slate-100">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                    <div className="space-y-4">
                        <div className="w-16 h-16 mx-auto rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                            <Microscope className="h-8 w-8" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">Topic-wise Tests</h3>
                        <p className="text-slate-600">Practice specific topics to strengthen your weak areas.</p>
                    </div>
                    <div className="space-y-4">
                        <div className="w-16 h-16 mx-auto rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
                            <Brain className="h-8 w-8" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">Full Length Mocks</h3>
                        <p className="text-slate-600">Simulate the real exam environment with timed mock tests.</p>
                    </div>
                    <div className="space-y-4">
                        <div className="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center text-green-600">
                            <Calculator className="h-8 w-8" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900">Performance Analytics</h3>
                        <p className="text-slate-600">Track your progress and identify areas for improvement.</p>
                    </div>
                </div>
            </section>
        </div>
    );
}
