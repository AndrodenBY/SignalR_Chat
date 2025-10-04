import React, { useEffect, useRef, useState } from "react";

export const Chat = ({ messages, room, sendMessage, closeChat }) => {
    const [message, setMessage] = useState("");
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    const onSendMessage = () => {
        if (message.trim()) {
            sendMessage(message);
            setMessage("");
        }
    };

    return (
        <div className="card col-md-6 p-4 shadow-lg mx-auto mt-5">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="card-title mb-0">{room}</h5>
                <button type="button" className="btn-close" aria-label="Close" onClick={closeChat}></button>
            </div>

            <div
                className="d-flex flex-column overflow-auto mb-3 p-2 border rounded"
                style={{ height: '400px' }}
            >
                {messages.map((messageInfo, index) => (
                    <div className="alert alert-secondary py-1 my-1" key={index}>
                        <strong>{messageInfo.userName}:</strong> {messageInfo.message}
                    </div>
                ))}
                <span ref={messagesEndRef} />
            </div>

            <div className="d-flex gap-2">
                <input
                    type="text"
                    className="form-control"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                            onSendMessage();
                        }
                    }}
                    placeholder="Enter your message"
                />
                <button type="button" className="btn btn-primary" onClick={onSendMessage} disabled={!message.trim()}>
                    Send
                </button>
            </div>
        </div>
    );
};