import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthLayout from "../../components/auth/AuthLayout";
import AuthInput from "../../components/auth/AuthInput";
import { useAuth } from "../../context/AuthContext";

const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault(); 

        setError("");

        if (!passwordRegex.test(password)) {
            setError("Password must contain at least 8 characters, including uppercase, lowercase, a number, and a special character.")
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            await register({ name, email, password });
            navigate("/dashboard");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to create your account. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthLayout
            pageTitle="Registration"
            title="Create your account"
            subtitle="Get started with your team's collaborative ERD workspace."
            footer={
                <p>
                    Already have an account?{" "}
                    <Link to="/login">Sign in</Link>
                </p>

            }
        >
            <form className="auth-form" onSubmit={handleSubmit}>

                <AuthInput
                    label="Full name"
                    name="name"
                    value={name}
                    placeholder="Enter your full name"
                    onChange={setName}
                />

                <AuthInput 
                    label="Email address"
                    name="email"
                    type="email"
                    value={email}
                    placeholder="you@example.com"
                    onChange={setEmail}
                />

                <AuthInput 
                    label="Password"
                    name="password"
                    type="password"
                    value={password}
                    placeholder="Create a password"
                    onChange={setPassword}
                />

                <AuthInput 
                    label="Confirm password"
                    name="confirmpassword"
                    type="password"
                    value={confirmPassword}
                    placeholder="Re-enter your password"
                    onChange={setConfirmPassword}
                />

                <p className="auth-terms">
                    By creating an account, you agree to our
                    Terms of Service and Privacy Policy.
                </p>

                {error && (
                    <div className="auth-error" role="alert">
                        {error}
                    </div>
                )}

                <button className="auth-submit" type="submit" disabled={loading}>
                    {loading ? "Creating account...." : "Create account"}
                </button>

            </form>
        </AuthLayout>
    );
}