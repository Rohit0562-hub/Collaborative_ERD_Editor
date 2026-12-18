type AuthInputProps = {
    label: string;
    name: string;
    type?: string;
    value: string;
    placeholder: string;
    error?: string;
    onChange: (value: string) => void;
};

export default function AuthInput({
    label,
    name,
    type = "text",
    value,
    placeholder,
    error,
    onChange
}: AuthInputProps) {
    return (
        <div className="auth-field">
            <label htmlFor="{name}">{label}</label>

            <input
            id={name}
            name={name}
            type={type}
            value={value}
            placeholder={placeholder}
            required
            autoComplete={
                name === "email" 
                    ? "email" 
                    : name === "password"
                        ? "current-password"
                        : name === "name"
                            ? "name"
                            : "new-password"
            }
            onChange={(event) => onChange(event.target.value)}
        />

        {error && (
            <span className="field-error">{error}</span>
        )}
        </div>
    );
}