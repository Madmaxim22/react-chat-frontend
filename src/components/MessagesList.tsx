import { useEffect, useMemo, useRef } from "react";
import type { Message } from "../service/api";

interface MessagesListProps {
    messages: Message[];
    userId: string;
}

function getColorForUser(userId: string): string {
    let hash = 0;
    for (let i = 0; i < userId.length; i += 1) {
        hash = (hash << 5) - hash + userId.charCodeAt(i);
        hash |= 0;
    }

    const hue = Math.abs(hash) % 360;
    return `hsl(${hue} 80% 70%)`;
}

function MessagesList({ messages, userId }: MessagesListProps) {
    const containerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return;
        }
        container.scrollTop = container.scrollHeight;
    }, [messages.length]);

    const userColors = useMemo(() => {
        const map = new Map<string, string>();
        messages.forEach((message) => {
            if (!map.has(message.userId)) {
                map.set(message.userId, getColorForUser(message.userId));
            }
        });
        return map;
    }, [messages]);

    return (
        <div ref={containerRef} className="messages-container">
            {messages.map((message) => {
                const isOwn = message.userId === userId;
                const color = userColors.get(message.userId);

                return (
                    <div
                        key={message.id}
                        className={isOwn ? "message message-own" : "message message-other"}
                        style={!isOwn ? { backgroundColor: color ?? undefined } : undefined}
                    >
                        <p className="message-content">{message.content}</p>
                    </div>
                );
            })}
        </div>
    );
}

export default MessagesList;