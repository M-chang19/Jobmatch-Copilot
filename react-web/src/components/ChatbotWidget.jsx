import React, { useEffect, useMemo, useState, useRef } from 'react';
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
    const messagesRef = useRef(null);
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

    useEffect(() => {
        // auto-scroll to bottom when messages change
        if (messagesRef.current) {
            messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
        }
    }, [messages, isOpen]);

    useEffect(() => {
        if (isOpen && inputRef.current) inputRef.current.focus();
    }, [isOpen]);

    const handleSend = async (text = input) => {
        const trimmed = text.trim();
        if (!trimmed || isLoading) return;

        const userMessage = { role: 'user', content: trimmed };
        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);
        setIsTyping(true);

        try {
            const response = await fetch('http://localhost:5000/api/chatbot/message', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: trimmed }),
            });

            const data = await response.json();
            const botReply = data.reply || getBotReply(trimmed, true);
            setMessages((prev) => [...prev, { role: 'bot', content: botReply }]);
        } catch (error) {
            setMessages((prev) => [
                ...prev,
                { role: 'bot', content: 'The assistant is temporarily unavailable. Please try again in a moment.' },
            ]);
        } finally {
            setIsLoading(false);
            setIsTyping(false);
        }
    };

    const quickSuggestions = useMemo(() => SUGGESTIONS, []);

    return (
        <div className="chatbot-widget">
            {isOpen ? (
                <div className="chatbot-panel">
                    <div className="chatbot-header">
                        <div className="chatbot-header-left">
                            <div className="chatbot-badge">🤖</div>
                            <div>
                                <div className="chatbot-title">Chatbot AI</div>
                                <div className="chatbot-subtitle">Quick tips for jobs, resumes, and applications</div>
                            </div>
                        </div>
                        <button
                            className="chatbot-close"
                            onClick={() => {
                                setIsOpen(false);
                                setIsMinimized(true);
                            }}
                            aria-label="Minimize assistant"
                        >
                            ×
                        </button>
                    </div>

                    <div className="chatbot-messages" ref={messagesRef} role="log" aria-live="polite">
                        {messages.map((message, index) => (
                            <div key={`${message.role}-${index}`} className={`message ${message.role}`}>
                                {message.content}
                            </div>
                        ))}
                        {isTyping && (
                            <div className="message bot typing">
                                <span className="dot" />
                                <span className="dot" />
                                <span className="dot" />
                            </div>
                        )}
                    </div>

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
                        <button className="chatbot-send" disabled={isLoading} type="submit">
                            Send
                        </button>
                    </form>
                </div>
            ) : isMinimized ? (
                <div
                    className="chatbot-minimized"
                    onClick={() => {
                        setIsOpen(true);
                        setIsMinimized(false);
                    }}
                    role="button"
                    tabIndex={0}
                >
                    <div className="chatbot-minimized-icon">💬</div>
                    <div className="chatbot-minimized-label">Chatbot AI</div>
                </div>
            ) : (
                <button className="chatbot-toggle" onClick={() => setIsOpen(true)} aria-label="Open assistant">
                    ✨
                </button>
            )}
        </div>
    );
}
