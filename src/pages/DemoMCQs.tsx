import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, ArrowRight, RefreshCw } from 'lucide-react';
import mcqData from '../data/demo_mcqs.json';

const DemoMCQs = () => {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [score, setScore] = useState(0);
    const [showResults, setShowResults] = useState(false);

    const currentQuestion = mcqData[currentQuestionIndex];

    const handleOptionClick = (option: string) => {
        if (isAnswered) return;
        setSelectedOption(option);
        setIsAnswered(true);
        if (option === currentQuestion.correctAnswer) {
            setScore(score + 1);
        }
    };

    const handleNext = () => {
        if (currentQuestionIndex < mcqData.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
            setSelectedOption(null);
            setIsAnswered(false);
        } else {
            setShowResults(true);
        }
    };

    const handleRestart = () => {
        setCurrentQuestionIndex(0);
        setSelectedOption(null);
        setIsAnswered(false);
        setScore(0);
        setShowResults(false);
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
            <div className="max-w-3xl w-full">
                <AnimatePresence mode="wait">
                    {!showResults ? (
                        <motion.div
                            key="quiz"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="bg-white rounded-2xl shadow-xl overflow-hidden"
                        >
                            {/* Header */}
                            <div className="bg-indigo-600 px-6 py-4 flex justify-between items-center text-white">
                                <div>
                                    <h2 className="text-xl font-bold">{currentQuestion.subject}</h2>
                                    <p className="text-indigo-200 text-sm">{currentQuestion.chapter}</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-2xl font-bold">{currentQuestionIndex + 1}</span>
                                    <span className="text-indigo-200">/{mcqData.length}</span>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="h-2 bg-gray-200">
                                <motion.div
                                    className="h-full bg-indigo-500"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${((currentQuestionIndex + 1) / mcqData.length) * 100}%` }}
                                    transition={{ duration: 0.5 }}
                                />
                            </div>

                            {/* Question */}
                            <div className="p-8">
                                <motion.h3
                                    key={currentQuestion.id}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="text-2xl font-semibold text-gray-800 mb-8"
                                >
                                    {currentQuestion.question}
                                </motion.h3>

                                <div className="space-y-4">
                                    {currentQuestion.options.map((option, index) => {
                                        const isSelected = selectedOption === option;
                                        const isCorrect = option === currentQuestion.correctAnswer;
                                        const showCorrect = isAnswered && isCorrect;
                                        const showWrong = isAnswered && isSelected && !isCorrect;

                                        let borderColor = 'border-gray-200';
                                        let bgColor = 'bg-white';
                                        let textColor = 'text-gray-700';

                                        if (showCorrect) {
                                            borderColor = 'border-green-500';
                                            bgColor = 'bg-green-50';
                                            textColor = 'text-green-700';
                                        } else if (showWrong) {
                                            borderColor = 'border-red-500';
                                            bgColor = 'bg-red-50';
                                            textColor = 'text-red-700';
                                        } else if (isSelected) {
                                            borderColor = 'border-indigo-500';
                                            bgColor = 'bg-indigo-50';
                                            textColor = 'text-indigo-700';
                                        }

                                        return (
                                            <motion.button
                                                key={option}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: index * 0.1 }}
                                                onClick={() => handleOptionClick(option)}
                                                disabled={isAnswered}
                                                className={`w-full text-left p-4 rounded-xl border-2 ${borderColor} ${bgColor} ${textColor} transition-all duration-200 flex items-center justify-between group hover:shadow-md`}
                                            >
                                                <span className="font-medium text-lg">
                                                    <span className="mr-4 text-gray-400 font-bold group-hover:text-indigo-500 transition-colors">
                                                        {String.fromCharCode(65 + index)}.
                                                    </span>
                                                    {option}
                                                </span>
                                                {showCorrect && <CheckCircle className="w-6 h-6 text-green-500" />}
                                                {showWrong && <XCircle className="w-6 h-6 text-red-500" />}
                                            </motion.button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="bg-gray-50 px-8 py-6 flex justify-end">
                                <button
                                    onClick={handleNext}
                                    disabled={!isAnswered}
                                    className={`flex items-center px-6 py-3 rounded-lg font-semibold text-white transition-all ${isAnswered
                                            ? 'bg-indigo-600 hover:bg-indigo-700 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                                            : 'bg-gray-300 cursor-not-allowed'
                                        }`}
                                >
                                    {currentQuestionIndex === mcqData.length - 1 ? 'Finish Quiz' : 'Next Question'}
                                    <ArrowRight className="ml-2 w-5 h-5" />
                                </button>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="results"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white rounded-2xl shadow-xl overflow-hidden p-8 text-center max-w-md mx-auto"
                        >
                            <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle className="w-12 h-12 text-indigo-600" />
                            </div>
                            <h2 className="text-3xl font-bold text-gray-800 mb-2">Quiz Completed!</h2>
                            <p className="text-gray-600 mb-8">Here is how you performed</p>

                            <div className="bg-gray-50 rounded-xl p-6 mb-8">
                                <div className="text-5xl font-bold text-indigo-600 mb-2">
                                    {Math.round((score / mcqData.length) * 100)}%
                                </div>
                                <p className="text-gray-500">
                                    You scored {score} out of {mcqData.length}
                                </p>
                            </div>

                            <button
                                onClick={handleRestart}
                                className="w-full flex items-center justify-center px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                            >
                                <RefreshCw className="mr-2 w-5 h-5" />
                                Try Again
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default DemoMCQs;
