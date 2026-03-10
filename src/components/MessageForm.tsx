import { useState } from "react";

/**
 * Свойства формы отправки сообщения.
 */
interface MessageFormProps {
    /**
     * Колбэк для добавления нового сообщения.
     *
     * @param messageContent - текст сообщения, введённый пользователем.
     */
    onAdded: (messageContent: string) => void;
    /** Флаг, указывающий, что сообщение сейчас отправляется. */
    isSending: boolean;
    /** Текст ошибки при отправке сообщения, если она произошла. */
    error: string | null;
}

/**
 * Форма отправки нового сообщения.
 *
 * @param props - свойства компонента `MessageForm`.
 */
function MessageForm({ onAdded, isSending, error }: MessageFormProps) {
    /** Локальное состояние с текстом сообщения, которое вводит пользователь. */
    const [messageContent, setMessageContent] = useState('');

    /**
     * Обработчик отправки формы.
     *
     * @param e - событие отправки формы.
     *
     * @remarks
     * Не допускает отправку пустого сообщения и повторный клик во время отправки.
     */
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const trimmed = messageContent.trim();
        if (!trimmed || isSending) {
            return;
        }
        onAdded(trimmed);
        setMessageContent('');
    };

    /** Флаг блокировки кнопки отправки, если идёт отправка или поле пустое. */
    const isSubmitDisabled = isSending || !messageContent.trim();

    return (
        <form className="form" onSubmit={handleSubmit}>
            <div className="form-field">
                <input
                    className="form-input"
                    type="text"
                    value={messageContent}
                    onChange={(e) => setMessageContent(e.target.value)}
                    placeholder="Введите сообщение..."
                />
                {error && <p className="form-error-text">{error}</p>}
            </div>
            <button className="btn-form" type="submit" disabled={isSubmitDisabled}>
                {isSending && <span className="btn-spinner" aria-hidden="true" />}
                <span>{isSending ? 'Отправка...' : 'Отправить'}</span>
            </button>
        </form>
    );
}

export default MessageForm;