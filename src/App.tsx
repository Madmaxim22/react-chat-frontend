import './App.css';
import { useEffect, useState, useCallback } from 'react';
import { getUserId } from './utils/storage';
import { messagesAPI, type Message, type NewMessagePayload } from './service/api';
import MessageForm from './components/MessageForm';
import MessagesList from './components/MessagesList';

const POLLING_INTERVAL_MS = 10000;

export default function App() {
    const userId = getUserId();
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [isSending, setIsSending] = useState<boolean>(false);
    const [sendError, setSendError] = useState<string | null>(null);

    const getLastMessageId = useCallback(
        (currentMessages: Message[]): number =>
            currentMessages.length === 0 ? 0 : currentMessages.length,
        [],
    );

    const fetchMessages = useCallback(async () => {
        setError(null);
        // всегда показываем состояние загрузки на время любого запроса
        setLoading(true);

        try {
            const lastMessageId = getLastMessageId(messages);
            const lastMessages = await messagesAPI.getLastMessages(lastMessageId);

            if (lastMessages.length > 0) {
                setMessages((prevMessages) => [...prevMessages, ...lastMessages]);
            }
        } catch (e) {
            const err = e as Error;
            setError(err.message || 'Ошибка загрузки сообщений');
        } finally {
            setLoading(false);
        }
    }, [getLastMessageId, messages]);

    useEffect(() => {
        // начальная загрузка
        void fetchMessages();

        const interval = setInterval(() => {
            void fetchMessages();
        }, POLLING_INTERVAL_MS);

        return () => clearInterval(interval);
    }, [fetchMessages]);

    const handleAddMessage = async (messageContent: string) => {
        if (!messageContent.trim()) {
            return;
        }

        setSendError(null);
        setIsSending(true);

        const payload: NewMessagePayload = {
            id: 0,
            userId,
            content: messageContent.trim(),
        };

        try {
            await messagesAPI.create(payload);
        } catch (e) {
            const err = e as Error;
            setSendError(err.message || 'Ошибка отправки сообщения');
        } finally {
            setIsSending(false);
        }
    };

    const handleRetryLoad = () => {
        void fetchMessages();
    };

    return (
        <div className="app">
            <h1 className="app-title">Chat</h1>
            {loading && messages.length === 0 && <p className="status-text">Загрузка сообщений...</p>}
            {error && (
                <div className="status-error">
                    <span>{error}</span>
                    <button type="button" onClick={handleRetryLoad}>
                        Повторить
                    </button>
                </div>
            )}
            <MessagesList
                messages={messages}
                userId={userId}
                isLoading={loading}
                isConnected={!error}
                hasError={Boolean(error)}
            />
            <MessageForm onAdded={handleAddMessage} isSending={isSending} error={sendError} />
        </div>
    );
}