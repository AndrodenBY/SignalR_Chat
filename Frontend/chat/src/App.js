import { useState } from "react";
import { EntryPoint } from "./components/EntryPoint.jsx";
import { HubConnectionBuilder } from "@microsoft/signalr";
import { Chat } from "./components/Chat.jsx";
import { Notification } from "./components/Notification.jsx";

const App = () => {
    const [connection, setConnection] = useState(null);
    const [messages, setMessages] = useState([]);
    const [room, setRoom] = useState([]);
    const [notification, setNotification] = useState(null);

    const join = async (userName, room) => {
        const connection = new HubConnectionBuilder()
            .withUrl("http://localhost:5050/chat")
            .withAutomaticReconnect()
            .build();

        connection.on("ReceiveMessage", (userName, message) => {
            setMessages((messages) => [...messages, { userName, message }]);
        });

        try {
            await setMessages([]);
            await connection.start();
            await connection.invoke("Join", { userName, room });

            setConnection(connection);
            setRoom(room);
            setNotification(`${userName} joined "${room}"`);
        } catch (error) {
            console.log(error);
        }
    };

    const sendMessage = async (message) => {
        await connection.invoke("SendMessage", message);
    };

    const closeChat = async () => {
        await connection.stop();
        setNotification(`You left "${room}"`);
        setConnection(null);
    };
    
    return (
        <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light position-relative">
            <div className="container">
                {notification && (
                    <Notification message={notification} onClose={() => setNotification(null)} />
                )}
                {connection ? (
                    <Chat
                        messages={messages}
                        sendMessage={sendMessage}
                        closeChat={closeChat}
                        room={room}
                    />
                ) : (
                    <EntryPoint join={join} />
                )}
            </div>
        </div>
    );
};

export default App;
