const API_URL = import.meta.env.VITE_API_URL;

export interface Message {
    id: number;
    userId: string;
    content: string;
}

export interface NewMessagePayload {
    id: number;
    userId: string;
    content: string;
}

async function checkResponse(response: Response): Promise<Response> {
    if (!response.ok) {
        const text = await response.text();
        throw new Error(text || response.statusText);
    }
    return response;
}

export const messagesAPI = {
    getLastMessages: async (lastMessageId: number): Promise<Message[]> => {
        const response = await fetch(`${API_URL}?from=${lastMessageId}`);
        await checkResponse(response);
        return response.json();
    },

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
