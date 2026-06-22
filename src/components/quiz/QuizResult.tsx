import { motion } from 'framer-motion';
import { CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

interface QuizResultProps {
    score: number;
    totalQuestions: number;
    correctCount: number;
    wrongCount: number;
    timeTaken: number;
    onRetry: () => void;
    onDashboard: () => void;
}

export default function QuizResult({
    score,
    totalQuestions,
    correctCount,
    wrongCount,
    timeTaken,
    onRetry,
    onDashboard
}: QuizResultProps) {
    const percentage = Math.round((score / totalQuestions) * 100);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="w-full max-w-md relative"
            >
                <Card className="p-8 text-center overflow-hidden relative shadow-2xl bg-white rounded-3xl">
                    {/* Close Button */}
                    <button
                        onClick={onDashboard}
                        className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
                    >
                        <XCircle size={24} />
                    </button>

                    <motion.div variants={item} className="mb-6 flex justify-center">
                        <div className="h-24 w-24 rounded-full bg-indigo-100 flex items-center justify-center shadow-sm">
                            <CheckCircle className="h-12 w-12 text-indigo-600" strokeWidth={2.5} />
                        </div>
                    </motion.div>

                    <motion.h2 variants={item} className="text-3xl font-bold text-slate-900 mb-2">
                        Quiz Completed!
                    </motion.h2>

                    <motion.p variants={item} className="text-slate-500 mb-8 text-lg">
                        Here is how you performed
                    </motion.p>

                    <motion.div variants={item} className="mb-8">
                        <div className="py-8 px-4 rounded-2xl bg-slate-50 border border-slate-100 mb-4">
                            <div className="text-6xl font-bold text-indigo-600 mb-2">{percentage}%</div>
                            <div className="text-slate-500 text-lg">
                                You scored {score} out of {totalQuestions}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-green-50 rounded-2xl border border-green-100">
                                <div className="text-3xl font-bold text-green-600 mb-1">{correctCount}</div>
                                <div className="text-green-700 font-medium text-sm">Correct</div>
                            </div>
                            <div className="p-4 bg-red-50 rounded-2xl border border-red-100">
                                <div className="text-3xl font-bold text-red-600 mb-1">{wrongCount}</div>
                                <div className="text-red-700 font-medium text-sm">Wrong</div>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div variants={item}>
                        <Button
                            size="lg"
                            onClick={onRetry}
                            leftIcon={<RotateCcw size={20} />}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-6 text-lg font-semibold shadow-lg shadow-indigo-200"
                        >
                            Try Again
                        </Button>
                    </motion.div>
                </Card>
            </motion.div>
        </div>
    );
}
