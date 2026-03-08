const API_URL = import.meta.env.VITE_API_URL;
import { v4 as uuidv4 } from 'uuid';

export interface Message{
    id: number;
    userId: typeof uuidv4;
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
    getLastMessages: async (): Promise<Message[]> => {
        const response = await fetch(API_URL);
        await checkResponse(response);
        return response.json();
    },

    create: async (message: Message): Promise<Message> => {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message }),
        });
        await checkResponse(response);
        return response.json();
    },
};
