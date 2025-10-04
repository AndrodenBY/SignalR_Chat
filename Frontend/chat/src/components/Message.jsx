export const Message = ({ messageInfo }) => {
    return (
        <div className="d-inline-block">
            <span className="small text-secondary">{messageInfo.userName}</span>
            <div className="p-2 bg-light rounded shadow-sm mt-1">
                {console.log(messageInfo)}
                {messageInfo.message}
            </div>
        </div>
    );
};
