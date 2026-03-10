import { useState } from "react";

interface MessageFormProps {
    onAdded: (messageContent: string) => void;
    isSending: boolean;
}

function MessageForm({ onAdded, isSending }: MessageFormProps) {
    const [messageContent, setMessageContent] = useState('');

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const trimmed = messageContent.trim();
        if (!trimmed || isSending) {
            return;
        }
        onAdded(trimmed);
        setMessageContent('');
    };

    const isSubmitDisabled = isSending || !messageContent.trim();

    return (
        <form className="form" onSubmit={handleSubmit}>
            <input
                className="form-input"
                type="text"
                value={messageContent}
                onChange={(e) => setMessageContent(e.target.value)}
                placeholder="Введите сообщение..."
            />
            <button className="btn-form" type="submit" disabled={isSubmitDisabled}>
                {isSending && <span className="btn-spinner" aria-hidden="true" />}
                <span>{isSending ? 'Отправка...' : 'Отправить'}</span>
            </button>
        </form>
    );
}

export default MessageForm;