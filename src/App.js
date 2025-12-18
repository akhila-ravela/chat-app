import "./App.css";
import React, { useEffect, useRef, useState } from "react";

export default function App() {
    return (
        <div className="app">
            <ChatInterface />
        </div>
    );
}

function ChatInterface() {
    const [messages, setMessages] = useState([
        createMessage("assistant", "Hello 👋 How can I help you?", true),
    ]);
    const [inputValue, setInputValue] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [showPlusMenu, setShowPlusMenu] = useState(false);
    const plusMenuRef = useRef(null);

    useEffect(() => {
        const onDown = (e) => {
            if (!plusMenuRef.current) return;
            if (!plusMenuRef.current.contains(e.target)) setShowPlusMenu(false);
        };
        document.addEventListener("mousedown", onDown);
        return () => document.removeEventListener("mousedown", onDown);
    }, []);


    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);

    const handleFeedback = (id, type) => {
        setMessages((prev) =>
            prev.map((m) => (m.id === id ? { ...m, feedback: type } : m))
        );
    };

    const sendMessage = () => {
        const text = inputValue.trim();
        if (!text) return;

        setMessages((prev) => [...prev, createMessage("user", text)]);
        setInputValue("");
        simulateAssistantReply();
    };

    const simulateAssistantReply = async () => {
        setIsTyping(true);

        const minTypingMs = 1000;
        const start = Date.now();

        try {
            const randomId = Math.floor(Math.random() * 500) + 1;
            const response = await fetch(
                `https://jsonplaceholder.typicode.com/comments/${randomId}`
            );
            const data = await response.json();

            const elapsed = Date.now() - start;
            const wait = Math.max(0, minTypingMs - elapsed);
            if (wait) await new Promise((r) => setTimeout(r, wait));

            setMessages((prev) => [
                ...prev,
                createMessage("assistant", data.body || "Hello 👋"),
            ]);
        } catch (e) {
            setMessages((prev) => [
                ...prev,
                createMessage("assistant", "Something went wrong 😢"),
            ]);
        } finally {
            setIsTyping(false);
        }
    };

    const toggleRecording = () => setIsRecording((prev) => !prev);

    const canSend = !!inputValue.trim();

    return (
        <div className="chat-container">
            <header className="chat-header">💬 Chat Bot</header>

            <div className="chat-messages">
                {messages.map((msg) => (
                    <Message key={msg.id} msg={msg} onFeedback={handleFeedback} />
                ))}

                {isTyping && <TypingIndicator />}

                <div ref={messagesEndRef} />
            </div>

            <div className="chat-input">
                <div className="plus-wrap" ref={plusMenuRef}>
                    <button
                        type="button"
                        className="plus-btn"
                        onClick={() => setShowPlusMenu((v) => !v)}
                        aria-label="More options"
                    >
                        +
                    </button>

                    {showPlusMenu && (
                        <div className="plus-menu">
                            <button type="button" onClick={() => { setShowPlusMenu(false); setIsRecording(true); }}>
                                🎙 Record
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowPlusMenu(false);
                                    document.getElementById("photoInput")?.click();
                                }}
                            >
                                🖼 Photo
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowPlusMenu(false);
                                    document.getElementById("fileInput")?.click();
                                }}
                            >
                                📎 File
                            </button>
                        </div>
                    )}
                </div>

                <input id="photoInput" type="file" accept="image/*" hidden />
                <input id="fileInput" type="file" hidden />


                <input
                    type="text"
                    placeholder="Type your message..."
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                    disabled={isRecording}
                />

                <button
                    onClick={sendMessage}
                    disabled={!canSend}
                    className={`send-btn ${canSend ? "active" : ""}`}
                    type="button"
                >
                    ↑
                </button>
            </div>
        </div>
    );
}

function Message({ msg, onFeedback }) {
    const { role, text, time, feedback } = msg;

    return (
        <div className={`message ${role}`}>
            {role === "assistant" && <Avatar role="assistant" />}

            <div className="message-row">
                <div className="bubble">
                    {text}
                    <div className="message-time">{time}</div>
                </div>

                {role === "assistant" && (
                    <div className="side-actions">
                        <button
                            className={feedback === "up" ? "active" : ""}
                            onClick={() => onFeedback(msg.id, "up")}
                            type="button"
                            aria-label="Thumbs up"
                        >
                            👍
                        </button>
                        <button
                            className={feedback === "down" ? "active" : ""}
                            onClick={() => onFeedback(msg.id, "down")}
                            type="button"
                            aria-label="Thumbs down"
                        >
                            👎
                        </button>
                    </div>
                )}
            </div>

            {role === "user" && <Avatar role="user" />}
        </div>
    );
}

function Avatar({ role }) {
    return <div className={`avatar ${role}`}>{role === "assistant" ? "🤖" : "👤"}</div>;
}

function TypingIndicator() {
    return (
        <div className="message assistant typing-row">
            <div className="avatar assistant avatar-typing">🤖</div>
            <div className="bubble typing">
                <span></span>
                <span></span>
                <span></span>
            </div>
        </div>
    );
}

function createMessage(role, text, isFirst = false) {
    return {
        id: Date.now() + Math.random(),
        role,
        text,
        time: isFirst
            ? new Date().toLocaleTimeString()
            : new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        feedback: null, // "up" | "down"
    };
}
