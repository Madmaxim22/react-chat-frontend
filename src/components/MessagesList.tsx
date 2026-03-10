import { useEffect, useMemo, useRef, useState } from "react";
import type { Message } from "../service/api";

interface MessagesListProps {
    messages: Message[];
    userId: string;
    isLoading: boolean;
    isConnected: boolean;
    hasError: boolean;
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

function MessagesList({ messages, userId, isLoading, isConnected, hasError }: MessagesListProps) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [isAtBottom, setIsAtBottom] = useState(true);
    const [newMessagesCount, setNewMessagesCount] = useState(0);
    const prevMessagesCountRef = useRef<number>(messages.length);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return;
        }

        const handleScroll = () => {
            const threshold = 40;
            const atBottom = container.scrollHeight - container.scrollTop - container.clientHeight <= threshold;
            setIsAtBottom(atBottom);

            if (atBottom) {
                setNewMessagesCount(0);
            }
        };

        container.addEventListener("scroll", handleScroll);

        return () => {
            container.removeEventListener("scroll", handleScroll);
        };
    }, []);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return;
        }

        const prevCount = prevMessagesCountRef.current;
        const nextCount = messages.length;

        const threshold = 40;
        const atBottom = container.scrollHeight - container.scrollTop - container.clientHeight <= threshold;

        if (atBottom) {
            container.scrollTop = container.scrollHeight;
            setIsAtBottom(true);
            setNewMessagesCount(0);
        } else if (nextCount > prevCount) {
            setNewMessagesCount((prev) => prev + (nextCount - prevCount));
        }

        prevMessagesCountRef.current = nextCount;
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

    const handleScrollToBottom = () => {
        const container = containerRef.current;
        if (!container) {
            return;
        }

        container.scrollTo({
            top: container.scrollHeight,
            behavior: "smooth",
        });
        setIsAtBottom(true);
        setNewMessagesCount(0);
    };

    const getStatusText = () => {
        if (hasError) {
            return "Соединение потеряно. Пробуем переподключиться…";
        }

        if (isLoading) {
            return "Загружаем новые сообщения…";
        }

        if (isConnected) {
            return "Подключено";
        }

        return "Ожидание соединения…";
    };

    const statusClassName = [
        "connection-status",
        hasError ? "connection-status--error" : "",
        !hasError && isLoading ? "connection-status--loading" : "",
        !hasError && !isLoading && isConnected ? "connection-status--ok" : "",
    ]
        .filter(Boolean)
        .join(" ");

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

            <div className="messages-footer">
                <div className={statusClassName}>{getStatusText()}</div>

                {!isAtBottom && newMessagesCount > 0 && (
                    <button
                        type="button"
                        className="new-messages-badge"
                        onClick={handleScrollToBottom}
                    >
                        Новые сообщения
                        {newMessagesCount > 1 ? ` (${newMessagesCount})` : ""}
                    </button>
                )}
            </div>
        </div>
    );
}

export default MessagesList;