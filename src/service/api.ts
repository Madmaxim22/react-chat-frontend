/**
 * Базовый URL HTTP‑API чата.
 *
 * @remarks
 * Использует удалённый продакшен‑сервер Railway.
 */
const API_URL = "https://react-chat-backend-production.up.railway.app";

/**
 * Сообщение чата, возвращаемое сервером.
 */
export interface Message {
    /** Уникальный идентификатор сообщения. */
    id: number;
    /** Идентификатор пользователя‑автора сообщения. */
    userId: string;
    /** Текст сообщения. */
    content: string;
}

/**
 * Полезная нагрузка для создания нового сообщения.
 *
 * @remarks
 * На сервер отправляется только текст сообщения, а идентификатор пользователя
 * определяется по сессионному cookie.
 */
export interface NewMessagePayload {
    content: string;
}

/**
 * Проверяет HTTP‑ответ и выбрасывает исключение для неуспешных статусов.
 *
 * @param response - исходный HTTP‑ответ `fetch`.
 * @returns Тот же объект `Response`, если статус успешный.
 * @throws `Error`, если статус не входит в диапазон 200–299.
 */
async function checkResponse(response: Response): Promise<Response> {
    if (!response.ok) {
        const text = await response.text();
        throw new Error(text || response.statusText);
    }
    return response;
}

/**
 * Ошибка HTTP‑запроса к API чата.
 *
 * @remarks
 * Содержит HTTP‑статус, чтобы вызывающий код мог различать 400/429 и прочие ошибки.
 */
export class ChatApiError extends Error {
    status?: number;

    constructor(message: string, status?: number) {
        super(message);
        this.name = "ChatApiError";
        this.status = status;
    }
}

/**
 * Данные о текущем пользователе, получаемые с сервера.
 *
 * @remarks
 * Сервер определяет пользователя по сессионному cookie и возвращает его идентификатор.
 */
export interface CurrentUser {
    userId: string;
}

/**
 * Получает данные о текущем пользователе по сессионному cookie.
 *
 * @returns Промис с объектом `CurrentUser`.
 *
 * @remarks
 * Ожидается, что на стороне сервера существует эндпоинт `/me`,
 * который возвращает JSON `{ userId: string }`.
 */
export async function getCurrentUser(): Promise<CurrentUser> {
    const response = await fetch(`${API_URL}/messages/me`, {
        // отправляем сессионный cookie, по которому сервер определяет пользователя
        credentials: "include",
    });
    await checkResponse(response);
    return response.json() as Promise<CurrentUser>;
}

/**
 * Клиент для работы с ресурсом сообщений.
 */
export const messagesAPI = {
    /**
     * Получает сообщения, начинающиеся с указанного идентификатора.
     *
     * @param lastMessageId - идентификатор последнего известного сообщения.
     * @returns Промис с массивом новых сообщений.
     *
     * @remarks
     * Используется для эмуляции "реалтайма" через периодический опрос.
     */
    getLastMessages: async (lastMessageId: number): Promise<Message[]> => {
        const response = await fetch(`${API_URL}/messages?from=${lastMessageId}`, {
            credentials: "include",
        });
        await checkResponse(response);
        return response.json();
    },

    /**
     * Создаёт новое сообщение на сервере.
     *
     * @param message - данные нового сообщения.
     * @returns Промис без значения, если запрос завершился успешно.
     */
    create: async (message: NewMessagePayload): Promise<void> => {
        const response = await fetch(`${API_URL}/messages`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: "include",
            body: JSON.stringify({ content: message.content }),
        });
        if (!response.ok) {
            const fallbackMessage =
                response.status === 400
                    ? "Некорректное сообщение."
                    : response.status === 429
                        ? "Слишком много сообщений, попробуйте позже."
                        : "Ошибка отправки сообщения.";

            throw new ChatApiError(fallbackMessage, response.status);
        }
    },
};
