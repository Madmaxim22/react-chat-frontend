import './App.css';
import { useEffect, useState, useCallback } from 'react';
import { messagesAPI, type Message, type NewMessagePayload, ChatApiError, getCurrentUser } from './service/api';
import MessageForm from './components/MessageForm';
import MessagesList from './components/MessagesList';

/**
 * Интервал опроса сервера за новыми сообщениями.
 *
 * @remarks
 * Используется в `useEffect` для настройки `setInterval`.
 */
const POLLING_INTERVAL_MS = 10000;

/**
 * Корневой компонент чата.
 *
 * @remarks
 * Отвечает за загрузку и периодическое обновление списка сообщений,
 * обработку ошибок, а также отправку новых сообщений.
 */
export default function App() {
    /** Уникальный идентификатор текущего пользователя, получаемый с сервера по сессии. */
    const [userId, setUserId] = useState<string>('');

    /** Список всех загруженных сообщений. */
    const [messages, setMessages] = useState<Message[]>([]);
    /** Состояние загрузки сообщений с сервера. */
    const [loading, setLoading] = useState<boolean>(false);
    /** Текст ошибки при загрузке сообщений. */
    const [error, setError] = useState<string | null>(null);
    /** Флаг отправки нового сообщения. */
    const [isSending, setIsSending] = useState<boolean>(false);
    /** Текст ошибки при отправке сообщения. */
    const [sendError, setSendError] = useState<string | null>(null);

    /**
     * Возвращает идентификатор последнего полученного сообщения.
     *
     * @param currentMessages - текущий список сообщений.
     * @returns Идентификатор последнего сообщения или `0`, если список пуст.
     *
     * @remarks
     * Значение используется при запросе к API, чтобы получить только новые сообщения.
     */
    const getLastMessageId = useCallback(
        (currentMessages: Message[]): number =>
            currentMessages.length === 0 ? 0 : currentMessages.length,
        [],
    );

    /**
     * Загружает новые сообщения, начиная с последнего уже известного идентификатора.
     *
     * @remarks
     * Обновляет состояние загрузки и ошибки, а также дополняет список сообщений
     * новыми элементами, если они пришли с сервера.
     */
    const fetchMessages = useCallback(async () => {
        setError(null);
        setLoading(true);

        try {
            const lastMessageId = getLastMessageId(messages);
            const lastMessages = await messagesAPI.getLastMessages(lastMessageId);

            if (lastMessages.length > 0) {
                setMessages((prevMessages) => [...prevMessages, ...lastMessages]);
            }
        } catch {
            setError('Не удалось загрузить сообщения. Попробуйте позже.');
        } finally {
            setLoading(false);
        }
    }, [getLastMessageId, messages]);

    useEffect(() => {
        void fetchMessages();

        const interval = setInterval(() => {
            void fetchMessages();
        }, POLLING_INTERVAL_MS);

        return () => clearInterval(interval);
    }, [fetchMessages]);

    /**
     * При монтировании приложения запрашивает у сервера текущего пользователя.
     *
     * @remarks
     * Сервер определяет пользователя по сессионному cookie и возвращает `userId`,
     * который затем используется для выделения собственных сообщений.
     */
    useEffect(() => {
        const fetchUser = async () => {
            try {
                const user = await getCurrentUser();
                setUserId(user.userId);
            } catch (e) {
                console.error('Не удалось получить текущего пользователя', e);
            }
        };

        void fetchUser();
    }, []);

    /**
     * Обработчик добавления нового сообщения.
     *
     * @param messageContent - текст сообщения, введённый пользователем.
     *
     * @remarks
     * Игнорирует пустые строки, отправляет данные на сервер и
     * обновляет состояние ошибок/отправки.
     */
    const handleAddMessage = async (messageContent: string) => {
        if (!messageContent.trim()) {
            return;
        }

        setSendError(null);
        setIsSending(true);

        const payload: NewMessagePayload = {
            content: messageContent.trim(),
        };

        try {
            await messagesAPI.create(payload);
        } catch (e) {
            const err = e as ChatApiError;

            if (err.status === 429) {
                setSendError('Слишком много сообщений, попробуйте через секунду.');
            } else if (err.status === 400) {
                setSendError('Текст сообщения пустой или слишком длинный.');
            } else {
                setSendError('Ошибка отправки сообщения.');
            }
        } finally {
            setIsSending(false);
        }
    };

    /**
     * Повторная попытка загрузки сообщений после ошибки.
     *
     * @remarks
     * Просто вызывает `fetchMessages` без изменения параметров.
     */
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