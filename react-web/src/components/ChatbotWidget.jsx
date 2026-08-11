import React, { useEffect, useMemo, useState, useRef } from 'react';
import { Sparkles, MessageCircle, Minus, X, Send, ArrowDown } from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import './ChatbotWidget.css';

const DEFAULT_MESSAGES = [
    {
        role: 'bot',
        content: 'Hi! I can help with job search tips, resume advice, applications, and platform features. Ask me anything.',
    },
];

const SUGGESTIONS = [
    'How do I improve my resume?',
    'How can I find better jobs?',
    'What features does JobMatch Copilot offer?',
    'How do I track my applications?',
];

// Gemini API keys start with "AIza" and are ~39 chars. Match loosely
// but specifically enough to avoid false positives on normal messages.
const GEMINI_KEY_PATTERN = /^AIza[0-9A-Za-z_-]{30,}$/;

function maskKey(key) {
    if (key.length <= 10) return '••••••••';
    return `${key.slice(0, 4)}••••••••${key.slice(-4)}`;
}

function getBotReply(message, user) {
    const text = message.toLowerCase();

    if (text.includes('resume') || text.includes('cv')) {
        return 'A strong resume should be tailored to the role, include measurable results, and keep the layout simple. I can also help you rewrite a specific bullet point.';
    }

    if (text.includes('job') || text.includes('apply') || text.includes('application')) {
        return 'For better job matches, save roles that fit your experience, tailor your cover letter, and follow up after applying. You can also use the dashboard to track each application status.';
    }

    if (text.includes('feature') || text.includes('offer') || text.includes('platform')) {
        return 'JobMatch Copilot helps you discover roles, save job alerts, manage applications, review companies, and build resumes and cover letters from one place.';
    }

    if (text.includes('alert') || text.includes('notification')) {
        return 'You can create job alerts for specific keywords and locations so new opportunities reach you quickly.';
    }

    if (text.includes('company') || text.includes('review')) {
        return 'Company reviews and trust signals can help you spot safer and better-fit employers before you apply.';
    }

    if (text.includes('hello') || text.includes('hi')) {
        return 'Hello! I am your JobMatch Copilot assistant. I can guide you through job searches, applications, and profile setup.';
    }

    if (user) {
        return `I can help with that. Try asking about resumes, applications, job alerts, or platform features. If you want, I can also suggest a step-by-step plan for your job search.`;
    }

    return 'I can help with resumes, job search strategy, applications, and platform features. What would you like to explore?';
}

export default function ChatbotWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [messages, setMessages] = useState(DEFAULT_MESSAGES);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [isAtBottom, setIsAtBottom] = useState(true);
    const [apiKey, setApiKey] = useState(() => {
        return localStorage.getItem('jobmatch-gemini-key') || import.meta.env.VITE_GEMINI_API_KEY || '';
    });
    const messagesRef = useRef(null);
    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        const stored = localStorage.getItem('jobmatch-chatbot-messages');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed) && parsed.length) {
                    setMessages(parsed);
                }
            } catch (error) {
                console.error('Failed to restore chatbot messages', error);
            }
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('jobmatch-chatbot-messages', JSON.stringify(messages));
    }, [messages]);

    const scrollToBottom = (behavior = 'auto') => {
        if (!bottomRef.current) return;
        bottomRef.current.scrollIntoView({ behavior, block: 'nearest' });
    };

    const handleScroll = () => {
        const el = messagesRef.current;
        if (!el) return;

        const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight <= 80;
        setIsAtBottom(atBottom);
    };

    useEffect(() => {
        if (!messagesRef.current) return;

        if (isAtBottom) {
            scrollToBottom('smooth');
        }
    }, [messages, isTyping]);

    useEffect(() => {
        if (isOpen && inputRef.current) inputRef.current.focus();
    }, [isOpen]);

    const handleSend = async (text = input) => {
        const trimmed = text.trim();
        if (!trimmed || isLoading) return;

        setInput('');

        // Handle an API key paste BEFORE it ever touches chat state.
        // Previously the raw key was pushed into `messages` (and therefore
        // persisted to localStorage in plain text) before this check ran.
        // Redact it here instead so the real key never lands in the
        // visible transcript or in storage.
        if (GEMINI_KEY_PATTERN.test(trimmed)) {
            localStorage.setItem('jobmatch-gemini-key', trimmed);
            setApiKey(trimmed);
            setMessages((prev) => [
                ...prev,
                { role: 'user', content: `Gemini API key: ${maskKey(trimmed)}` },
                {
                    role: 'bot',
                    content:
                        'Got it — key saved locally for this browser and AI mode is unlocked. Heads up: this key is used directly from the browser, so anyone with access to this device or its dev tools could read it. For anything beyond local testing, route Gemini calls through a backend instead of storing the key client-side.',
                },
            ]);
            return;
        }

        const userMessage = { role: 'user', content: trimmed };
        setMessages((prev) => [...prev, userMessage]);
        setIsLoading(true);
        setIsTyping(true);

        try {
            if (!apiKey) {
                // Check local rules first
                const localReply = getBotReply(trimmed, true);
                if (localReply !== 'I can help with resumes, job search strategy, applications, and platform features. What would you like to explore?') {
                    setMessages((prev) => [...prev, { role: 'bot', content: localReply }]);
                } else {
                    setMessages((prev) => [
                        ...prev,
                        { role: 'bot', content: "To answer that in detail, I need to use my full AI capabilities! Please paste your Google Gemini API key here, or ask me about our standard platform features." }
                    ]);
                }
                setIsLoading(false);
                setIsTyping(false);
                return;
            }

            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({
                model: 'gemini-1.5-flash',
                systemInstruction: "You are the JobMatch Copilot AI assistant. You help users with career advice, resumes, job applications, and platform features. Be concise, helpful, and professional but friendly."
            });

            // Convert messages for Gemini
            let validHistory = [];
            let lastRole = null;
            messages.forEach(m => {
                const role = m.role === 'bot' ? 'model' : 'user';
                if (role !== lastRole) {
                    validHistory.push({ role, parts: [{ text: m.content }] });
                    lastRole = role;
                } else if (validHistory.length > 0) {
                    validHistory[validHistory.length - 1].parts[0].text += '\n' + m.content;
                }
            });
            // Ensure first message is user
            if (validHistory.length > 0 && validHistory[0].role === 'model') {
                validHistory.shift();
            }

            const chat = model.startChat({ history: validHistory });

            const result = await chat.sendMessage(trimmed);
            const responseText = result.response.text();

            setMessages((prev) => [...prev, { role: 'bot', content: responseText }]);
        } catch (error) {
            console.error(error);
            setMessages((prev) => [
                ...prev,
                { role: 'bot', content: 'Oops! Something went wrong communicating with the AI. Please check your API key or try again later.' },
            ]);
        } finally {
            setIsLoading(false);
            setIsTyping(false);
        }
    };

    const quickSuggestions = useMemo(() => SUGGESTIONS, []);

    const openFromMinimized = () => {
        setIsOpen(true);
        setIsMinimized(false);
    };

    return (
        <div className="chatbot-widget">
            {isOpen ? (
                <div className="chatbot-panel">
                    <div className="chatbot-header">
                        <div className="chatbot-header-left">
                            <div className="chatbot-badge">
                                <Sparkles size={16} />
                            </div>
                            <div>
                                <div className="chatbot-title">Copilot Assistant</div>
                                <div className="chatbot-subtitle">Tips for jobs, resumes &amp; applications</div>
                            </div>
                        </div>
                        <div className="chatbot-header-actions">
                            <button
                                className="chatbot-icon-btn"
                                onClick={() => {
                                    setIsOpen(false);
                                    setIsMinimized(true);
                                }}
                                aria-label="Minimize assistant"
                                type="button"
                            >
                                <Minus size={15} />
                            </button>
                            <button
                                className="chatbot-icon-btn"
                                onClick={() => {
                                    setIsOpen(false);
                                    setIsMinimized(false);
                                }}
                                aria-label="Close assistant"
                                type="button"
                            >
                                <X size={15} />
                            </button>
                        </div>
                    </div>

                    <div className="chatbot-messages" ref={messagesRef} onScroll={handleScroll} role="log" aria-live="polite">
                        {messages.map((message, index) => (
                            <div key={`${message.role}-${index}`} className={`message-row ${message.role}`}>
                                {message.role === 'bot' && <div className="msg-avatar"><Sparkles size={12} /></div>}
                                <div className={`message ${message.role}`}>
                                    {message.content}
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="message-row bot">
                                <div className="msg-avatar"><Sparkles size={12} /></div>
                                <div className="message bot typing">
                                    <span className="dot" />
                                    <span className="dot" />
                                    <span className="dot" />
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {!isAtBottom && (
                        <button className="chatbot-scroll-button" type="button" onClick={() => scrollToBottom('smooth')}>
                            <ArrowDown size={12} /> Jump to latest
                        </button>
                    )}

                    <div className="chatbot-suggestions">
                        {quickSuggestions.map((suggestion) => (
                            <button key={suggestion} className="suggestion-chip" onClick={() => handleSend(suggestion)}>
                                {suggestion}
                            </button>
                        ))}
                    </div>

                    <form
                        className="chatbot-form"
                        onSubmit={(event) => {
                            event.preventDefault();
                            handleSend();
                        }}
                    >
                        <input
                            className="chatbot-input"
                            ref={inputRef}
                            value={input}
                            onChange={(event) => setInput(event.target.value)}
                            placeholder="Ask the assistant..."
                        />
                        <button className="chatbot-send" disabled={isLoading || !input.trim()} type="submit" aria-label="Send message">
                            <Send size={15} />
                        </button>
                    </form>
                </div>
            ) : isMinimized ? (
                <div className="chatbot-minimized-wrapper">
                    <div
                        className="chatbot-minimized"
                        onClick={openFromMinimized}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault();
                                openFromMinimized();
                            }
                        }}
                        role="button"
                        tabIndex={0}
                    >
                        <div className="chatbot-minimized-icon"><MessageCircle size={16} /></div>
                        <div className="chatbot-minimized-label">Copilot Assistant</div>
                    </div>
                    <button
                        className="chatbot-minimized-close"
                        type="button"
                        onClick={() => setIsMinimized(false)}
                        aria-label="Close assistant"
                    >
                        <X size={13} />
                    </button>
                </div>
            ) : (
                <button className="chatbot-toggle" onClick={() => setIsOpen(true)} aria-label="Open assistant">
                    <span className="chatbot-toggle-ring" />
                    <Sparkles size={20} />
                </button>
            )}
        </div>
    );
}