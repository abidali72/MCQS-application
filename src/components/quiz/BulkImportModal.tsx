import React, { useState } from 'react';
import { X, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '../ui/Button';

interface BulkImportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onImport: (questions: any[]) => void;
}

export default function BulkImportModal({ isOpen, onClose, onImport }: BulkImportModalProps) {
    const [text, setText] = useState('');
    const [error, setError] = useState<string | null>(null);

    if (!isOpen) return null;

    const parseQuestions = () => {
        try {
            const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
            const newQuestions: any[] = [];
            let currentQuestion: any = null;

            // Simple heuristic parsing
            // Recognized formats:
            // 1. Question text...
            // A) Option
            // B) Option
            // Answer: A

            lines.forEach(line => {
                // Check for Option start (A), A., 1), 1., etc)
                const optionMatch = line.match(/^([A-D])[).]\s*(.+)$/i);
                const answerMatch = line.match(/^(Answer|Correct|Ans):\s*([A-D])/i);

                if (answerMatch) {
                    if (currentQuestion) {
                        const correctChar = answerMatch[2].toUpperCase();
                        const correctIndex = correctChar.charCodeAt(0) - 65;
                        if (correctIndex >= 0 && correctIndex <= 3) {
                            currentQuestion.correct = correctIndex;
                        }
                    }
                } else if (optionMatch) {
                    if (!currentQuestion) return; // Ignore options without question
                    const index = optionMatch[1].toUpperCase().charCodeAt(0) - 65;
                    if (index >= 0 && index <= 3) {
                        currentQuestion.options[index] = optionMatch[2].trim();
                    }
                } else {
                    // Assume it's a new question or continuation
                    // If line starts with a number (1., 2.), it's definitely a new question
                    const questionStart = line.match(/^\d+[\.)]\s*(.+)$/);

                    if (questionStart || !currentQuestion || (currentQuestion.options[0])) {
                        // Start new question if explicit number OR previous question has options already (formatted block ended)
                        if (currentQuestion && currentQuestion.text) {
                            newQuestions.push(currentQuestion);
                        }
                        currentQuestion = {
                            id: Date.now() + Math.random(),
                            text: questionStart ? questionStart[1] : line,
                            options: ['', '', '', ''],
                            correct: 0,
                            image: null
                        };
                    } else {
                        // Append to current question text
                        currentQuestion.text += ' ' + line;
                    }
                }
            });

            // Push last question
            if (currentQuestion && currentQuestion.text) {
                newQuestions.push(currentQuestion);
            }

            if (newQuestions.length === 0) {
                setError("No questions found. Please check format.");
                return;
            }

            onImport(newQuestions);
            onClose();
            setText('');
            setError(null);
        } catch (e) {
            setError("Error parsing text. Please ensure format is correct.");
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                            <FileText size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Bulk Import Questions</h2>
                            <p className="text-sm text-gray-500">Paste your questions below to import them instantly</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X size={20} className="text-gray-500" />
                    </button>
                </div>

                <div className="p-6 flex-1 overflow-y-auto">
                    {error && (
                        <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-xl flex items-center">
                            <AlertCircle size={20} className="mr-2" />
                            {error}
                        </div>
                    )}

                    <div className="mb-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <h4 className="font-semibold text-gray-700 text-sm mb-2">Supported Format:</h4>
                        <pre className="text-xs text-gray-600 font-mono whitespace-pre-wrap">
                            {`1. What is the capital of France?
A) London
B) Paris
C) Berlin
D) Madrid
Answer: B

2. Next question...`}
                        </pre>
                    </div>

                    <textarea
                        className="w-full h-80 p-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:bg-white focus:border-indigo-500 outline-none transition-all font-mono text-sm resize-none"
                        placeholder="Paste your questions here..."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                    />
                </div>

                <div className="p-6 border-t border-gray-100 flex justify-end space-x-3">
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button onClick={parseQuestions} leftIcon={<CheckCircle size={18} />}>
                        Process & Import
                    </Button>
                </div>
            </div>
        </div>
    );
}
