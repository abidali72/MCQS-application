import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { Card } from './Card';
import { CheckCircle, XCircle } from 'lucide-react';

interface Option {
    id: string;
    text: string;
    imageUrl?: string;
}

interface QuestionCardProps {
    question: string;
    imageUrl?: string;
    options: Option[];
    selectedOptionId?: string;
    correctOptionId?: string;
    isSubmitted?: boolean;
    onOptionSelect: (id: string) => void;
}

export function QuestionCard({
    question,
    imageUrl,
    options,
    selectedOptionId,
    correctOptionId,
    isSubmitted = false,
    onOptionSelect,
}: QuestionCardProps) {
    return (
        <Card className="w-full max-w-3xl mx-auto p-6 md:p-8 backdrop-blur-xl bg-white/80 shadow-2xl border-white/50">
            {/* Question Image */}
            {imageUrl && (
                <div className="mb-6 rounded-2xl overflow-hidden shadow-lg h-64 w-full">
                    <img
                        src={imageUrl}
                        alt="Question Context"
                        className="w-full h-full object-cover"
                    />
                </div>
            )}

            {/* Question Text */}
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-8 leading-tight">
                {question}
            </h2>

            {/* Options Grid */}
            <div className={cn(
                "grid gap-4",
                options.some(opt => opt.imageUrl) ? "grid-cols-2" : "grid-cols-1"
            )}>
                {options.map((option) => {
                    const isSelected = selectedOptionId === option.id;
                    const isCorrect = correctOptionId === option.id;
                    const isWrong = isSubmitted && isSelected && !isCorrect;
                    const showCorrect = isSubmitted && isCorrect;

                    return (
                        <motion.button
                            key={option.id}
                            disabled={isSubmitted}
                            whileHover={!isSubmitted ? { scale: 1.02 } : {}}
                            whileTap={!isSubmitted ? { scale: 0.98 } : {}}
                            animate={isWrong ? { x: [-10, 10, -10, 10, 0] } : {}}
                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            onClick={() => onOptionSelect(option.id)}
                            className={cn(
                                "relative p-4 rounded-xl border-2 text-left transition-all duration-300 flex flex-col overflow-hidden",
                                !isSubmitted && isSelected && "border-primary-500 bg-primary-50 shadow-md ring-2 ring-primary-500/20",
                                !isSubmitted && !isSelected && "border-slate-200 bg-white hover:border-primary-300 hover:bg-slate-50",
                                isSubmitted && showCorrect && "border-green-500 bg-green-50 ring-2 ring-green-500/20",
                                isSubmitted && isWrong && "border-red-500 bg-red-50 ring-2 ring-red-500/20",
                                isSubmitted && !isSelected && !showCorrect && "opacity-50 grayscale"
                            )}
                        >
                            {option.imageUrl && (
                                <div className="mb-3 rounded-lg overflow-hidden h-32 w-full">
                                    <img
                                        src={option.imageUrl}
                                        alt={option.text}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            )}

                            <div className="flex items-center justify-between w-full">
                                <span className={cn(
                                    "font-medium text-lg",
                                    !isSubmitted && isSelected ? "text-primary-700" : "text-slate-700",
                                    isSubmitted && showCorrect && "text-green-700",
                                    isSubmitted && isWrong && "text-red-700"
                                )}>
                                    {option.text}
                                </span>

                                {/* Status Icons */}
                                {isSubmitted && showCorrect && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="text-green-500"
                                    >
                                        <CheckCircle size={24} />
                                    </motion.div>
                                )}
                                {isSubmitted && isWrong && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="text-red-500"
                                    >
                                        <XCircle size={24} />
                                    </motion.div>
                                )}
                            </div>

                            {/* Selection Indicator (Pre-submission) */}
                            {!isSubmitted && isSelected && (
                                <div className="absolute top-4 right-4 h-3 w-3 rounded-full bg-primary-500 shadow-sm" />
                            )}
                        </motion.button>
                    );
                })}
            </div>
        </Card>
    );
}
