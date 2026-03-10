import { useEffect, useMemo, useRef, useState } from "react";
import type { Message } from "../service/api";

interface MessagesListProps {
    /** Список сообщений, отображаемый в чате. */
    messages: Message[];
    /** Идентификатор текущего пользователя (для выделения своих сообщений). */
    userId: string;
    /** Флаг загрузки новых сообщений. */
    isLoading: boolean;
    /** Флаг активного соединения с сервером. */
    isConnected: boolean;
    /** Флаг ошибки соединения. */
    hasError: boolean;
}

/**
 * Вычисляет цвет фона для сообщений конкретного пользователя.
 *
 * @param userId - идентификатор пользователя, для которого нужен цвет.
 * @returns Цвет в формате HSL, детерминированно зависящий от `userId`.
 *
 * @remarks
 * Нужен для визуального различения сообщений от разных пользователей.
 */
function getColorForUser(userId: string): string {
    let hash = 0;
    for (let i = 0; i < userId.length; i += 1) {
        hash = (hash << 5) - hash + userId.charCodeAt(i);
        hash |= 0;
    }

    const hue = Math.abs(hash) % 360;
    return `hsl(${hue} 80% 70%)`;
}

/**
 * Список сообщений чата с автоматической прокруткой и индикатором новых сообщений.
 *
 * @param props - свойства компонента `MessagesList`.
 */
function MessagesList({ messages, userId, isLoading, isConnected, hasError }: MessagesListProps) {
    /** Ссылка на контейнер со списком сообщений. */
    const containerRef = useRef<HTMLDivElement | null>(null);
    /** Флаг, указывающий, находится ли пользователь внизу списка. */
    const [isAtBottom, setIsAtBottom] = useState(true);
    /** Количество новых сообщений, появившихся, пока пользователь листает историю. */
    const [newMessagesCount, setNewMessagesCount] = useState(0);
    /** Предыдущее количество сообщений для вычисления числа новых. */
    const prevMessagesCountRef = useRef<number>(messages.length);

    /**
     * Эффект, отслеживающий прокрутку контейнера.
     *
     * @remarks
     * Обновляет флаг `isAtBottom` и при достижении низа сбрасывает
     * счётчик новых сообщений.
     */
    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return;
        }

        const handleScroll = () => {
            const threshold = 123;
            const atBottom = container.scrollHeight - container.scrollTop - container.clientHeight <= threshold;
            console.log(atBottom);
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

    /**
     * Эффект, реагирующий на изменение количества сообщений.
     *
     * @remarks
     * Автоматически прокручивает список вниз, если пользователь находится у низа,
     * и увеличивает счётчик новых сообщений, если пользователь смотрит историю.
     */
    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return;
        }

        const prevCount = prevMessagesCountRef.current;
        const nextCount = messages.length;

        const threshold = 120;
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

    /**
     * Карта цветов пользователей.
     *
     * @remarks
     * Мемоизируется, чтобы не пересчитывать цвет при каждом рендере.
     */
    const userColors = useMemo(() => {
        const map = new Map<string, string>();
        messages.forEach((message) => {
            if (!map.has(message.userId)) {
                map.set(message.userId, getColorForUser(message.userId));
            }
        });
        return map;
    }, [messages]);

    /**
     * Прокручивает список сообщений к последнему элементу и
     * сбрасывает счётчик новых сообщений.
     */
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

    /**
     * Возвращает текст статуса соединения.
     *
     * @returns Локализованная строка статуса.
     */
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

    /**
     * CSS‑классы для отображения статуса соединения.
     */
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
                // свои сообщения выделяются отдельным стилем
                const isOwn = message.userId === userId;
                const color = userColors.get(message.userId);

                return (
                    <div
                        key={message.id}
                        className={isOwn ? "message message-own" : "message message-other"}
                        // для чужих сообщений добавляем цвет фона по userId
                        style={!isOwn ? { backgroundColor: color ?? undefined } : undefined}
                    >
                        <p className="message-content">{message.content}</p>
                    </div>
                );
            })}

            <div className="messages-footer">
                <div className={statusClassName}>{getStatusText()}</div>

                {/* показываем кнопку прокрутки вниз только если есть непрочитанные новые сообщения */}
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