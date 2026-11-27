type ButtonProps = {
    isPending: boolean;
    className: string;
    type: 'button' | 'submit' | 'reset' | undefined;
};

export const Button = ({ isPending, className, type = 'button' }: ButtonProps) => {
    return (
        <button
            type={type}
            className={className}
            disabled={isPending}
            aria-disabled={isPending}
            aria-busy={isPending}>
            <span>{isPending ? 'Submitting…' : 'Subscribe'}</span>
        </button>
    );
};
