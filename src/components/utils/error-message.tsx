type ErrorMessageProps = {
    id?: string;
    message: string;
    role?: 'alert' | 'status';
};

export const ErrorMessage = ({ id, message, role }: ErrorMessageProps) => {
    return (
        <div
            id={id}
            className="text-center text-[#e9247b] font-medium"
            role={role}
            aria-live={role === 'status' ? 'polite' : undefined}>
            {message}
        </div>
    );
};
