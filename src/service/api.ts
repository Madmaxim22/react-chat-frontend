/**
 * Базовый URL HTTP‑API чата.
 *
 * @remarks
 * Берётся из переменных окружения Vite (`import.meta.env.VITE_API_URL`).
 */
const API_URL = import.meta.env.VITE_API_URL;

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
 * Структура тела POST‑запроса к API.
 */
export interface NewMessagePayload {
    /** Идентификатор сообщения. На клиенте может быть заглушкой (например, `0`). */
    id: number;
    /** Идентификатор пользователя‑отправителя. */
    userId: string;
    /** Текст сообщения. */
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
        const response = await fetch(`${API_URL}?from=${lastMessageId}`);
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
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(message),
        });
        await checkResponse(response);
    },
};
