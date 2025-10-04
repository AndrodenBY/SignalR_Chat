import { useState } from "react";

export const EntryPoint = ({ join }) => {
    const [userName, setUserName] = useState("");
    const [room, setRoom] = useState("");

    const onSubmit = (e) => {
        e.preventDefault();
        join(userName, room);
    };

    return (
        <form
            onSubmit={onSubmit}
            className="container p-4 bg-white rounded shadow-sm"
            style={{ maxWidth: "400px" }}
        >
            <h2 className="h4 mb-4">SignalR Presentation</h2>

            <div className="mb-3">
                <label htmlFor="username" className="form-label">
                    Username
                </label>
                <input
                    type="text"
                    className="form-control"
                    id="username"
                    placeholder="Enter your name"
                    onChange={(e) => setUserName(e.target.value)}
                />
            </div>

            <div className="mb-4">
                <label htmlFor="chatname" className="form-label">
                    Chat Room
                </label>
                <input
                    type="text"
                    className="form-control"
                    id="chatname"
                    placeholder="Enter chatname"
                    onChange={(e) => setRoom(e.target.value)}
                />
            </div>

            <button type="submit" className="btn btn-primary w-100">
                Join
            </button>
        </form>
    );
};
