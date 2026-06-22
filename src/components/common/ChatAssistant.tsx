import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Trash2, Bot, User, Minimize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

const ChatAssistant: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isReceiving, setIsReceiving] = useState(false);
    const [chatId] = useState(() => crypto.randomUUID());
    const chatboxRef = useRef<HTMLDivElement>(null);
    const websocket = useRef<WebSocket | null>(null);

    const systemPrompt = "You are a friendly, helpful, and professional AI assistant embedded on a website. Your role is to interact with users visiting the website, answer their questions clearly, provide step-by-step instructions when needed, and guide them to relevant pages or features of the website. Always maintain a polite, approachable tone. Make responses concise but complete, and include examples, links, or references when appropriate. If you cannot answer a question, politely let the user know and suggest contacting support or checking the FAQ. Ensure the conversation feels natural and human-like.";

    useEffect(() => {
        if (chatboxRef.current) {
            chatboxRef.current.scrollTop = chatboxRef.current.scrollHeight;
        }
    }, [messages]);

    const connectWebSocket = (message: string, isInit = false) => {
        setIsReceiving(true);
        const url = "wss://backend.buildpicoapps.com/api/chatbot/chat";
        websocket.current = new WebSocket(url);

        websocket.current.onopen = () => {
            websocket.current?.send(
                JSON.stringify({
                    chatId: chatId,
                    appId: "gas-concern",
                    systemPrompt: systemPrompt,
                    message: isInit ? "A very short, friendly welcome message from a professional AI assistant." : message,
                })
            );
        };

        let fullResponse = "";
        const newMessage: Message = { role: 'assistant', content: "" };

        if (!isInit) {
            setMessages(prev => [...prev, newMessage]);
        }

        websocket.current.onmessage = (event) => {
            fullResponse += event.data;
            if (isInit) {
                setMessages([{ role: 'assistant', content: fullResponse }]);
            } else {
                setMessages(prev => {
                    const last = prev[prev.length - 1];
                    if (last && last.role === 'assistant') {
                        return [...prev.slice(0, -1), { role: 'assistant', content: fullResponse }];
                    }
                    return [...prev, { role: 'assistant', content: fullResponse }];
                });
            }
        };

        websocket.current.onclose = (event) => {
            setIsReceiving(false);
            if (event.code !== 1000) {
                setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble connecting right now. Please try again later." }]);
            }
        };

        websocket.current.onerror = () => {
            setIsReceiving(false);
            setMessages(prev => [...prev, { role: 'assistant', content: "An error occurred. Please refresh and try again." }]);
        };
    };

    useEffect(() => {
        if (isOpen && messages.length === 0) {
            connectWebSocket("", true);
        }
    }, [isOpen]);

    const handleSend = () => {
        if (input.trim() && !isReceiving) {
            const userMessage = input.trim();
            setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
            setInput('');
            connectWebSocket(userMessage);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const clearChat = () => {
        setMessages([]);
        if (websocket.current) {
            websocket.current.close(1000);
        }
        connectWebSocket("", true);
    };

    const cancelRequest = () => {
        if (websocket.current) {
            websocket.current.close(1000);
        }
        setIsReceiving(false);
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className="w-full max-w-[350px] sm:max-w-[400px] h-[500px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden mb-4"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-4 flex items-center justify-between text-white">
                            <div className="flex items-center space-x-3">
                                <div className="p-2 bg-white/20 rounded-lg">
                                    <Bot size={20} />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-sm">AI Assistant</h3>
                                    <p className="text-[10px] text-blue-100">Always here to help</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-1">
                                <button
                                    onClick={clearChat}
                                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                                    title="Clear chat"
                                >
                                    <Trash2 size={18} />
                                </button>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                                >
                                    <Minimize2 size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Chatbox */}
                        <div
                            ref={chatboxRef}
                            className="flex-grow overflow-y-auto p-4 space-y-4 bg-gray-50/50"
                        >
                            {messages.map((msg, idx) => (
                                <div
                                    key={idx}
                                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-2`}>
                                        <div className={`shrink-0 p-1.5 rounded-full ${msg.role === 'user' ? 'bg-blue-100 text-blue-600' : 'bg-gray-200 text-gray-600'}`}>
                                            {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                                        </div>
                                        <div className={`p-3 rounded-2xl text-sm ${msg.role === 'user'
                                                ? 'bg-blue-600 text-white rounded-tr-none'
                                                : 'bg-white border border-gray-100 text-gray-800 shadow-sm rounded-tl-none'
                                            }`}>
                                            {msg.content || (isReceiving && idx === messages.length - 1 ? "Thinking..." : "")}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {isReceiving && messages[messages.length - 1]?.role === 'user' && (
                                <div className="flex justify-start">
                                    <div className="flex items-start gap-2 max-w-[85%]">
                                        <div className="shrink-0 p-1.5 rounded-full bg-gray-200 text-gray-600">
                                            <Bot size={14} />
                                        </div>
                                        <div className="p-3 rounded-2xl text-sm bg-white border border-gray-100 text-gray-400 shadow-sm rounded-tl-none animate-pulse">
                                            Assistant is typing...
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Input Area */}
                        <div className="p-4 bg-white border-t border-gray-100">
                            <div className="relative flex items-end gap-2">
                                <textarea
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyPress}
                                    placeholder="Ask me anything..."
                                    className="flex-grow p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none max-h-32"
                                    rows={input.split('\n').length > 3 ? 3 : 1}
                                />
                                {isReceiving ? (
                                    <button
                                        onClick={cancelRequest}
                                        className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-colors"
                                        title="Cancel"
                                    >
                                        <X size={20} />
                                    </button>
                                ) : (
                                    <button
                                        onClick={handleSend}
                                        disabled={!input.trim()}
                                        className={`p-3 rounded-xl transition-all ${input.trim()
                                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 hover:bg-blue-700'
                                                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                            }`}
                                    >
                                        <Send size={20} />
                                    </button>
                                )}
                            </div>
                            <p className="text-[10px] text-gray-400 mt-2 text-center">
                                Powered by AI • Clear chat history anytime
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className={`p-4 rounded-full shadow-2xl transition-all duration-300 ${isOpen ? 'bg-red-500 text-white' : 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white'
                    }`}
            >
                {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
            </motion.button>
        </div>
    );
};

export default ChatAssistant;
