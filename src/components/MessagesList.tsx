import type { Message } from "../service/api";

function MessagesList({ messages, userId }: { messages: Message[], userId: string }) {
    
    return (
        <div>
            {messages.map((message) => (
                <div key={message.id} className={message.userId === userId ? 'message' : 'message-other'}>
                    <p className="message-content">{message.content}</p>
                </div>
            ))}
        </div>
    );
}

export default MessagesList;