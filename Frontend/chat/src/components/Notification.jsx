import { useEffect } from "react";

export const Notification = ({ message, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose();
        }, 3000);

        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div className="position-fixed top-0 start-50 translate-middle-x mt-3 z-3">
            <div className="alert alert-info shadow-sm text-center" role="alert">
                {message}
            </div>
        </div>
    );
};
