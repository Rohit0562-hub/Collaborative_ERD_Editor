import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthLayout from "../../components/auth/AuthLayout";
import AuthInput from "../../components/auth/AuthInput";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        
        setError("");
        setLoading(true);

        try {
            await login({email, password});
            navigate("/dashboard");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to log in. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthLayout
            pageTitle="Login"
            title="Welcome back"
            subtitle="Sign in to continue working on your diagrams."
            footer={
                <p>
                    Don't have an account?{" "}
                    <Link to="/register">Create account</Link>
                </p>
            }
        >
            <form className="auth-form" onSubmit={handleSubmit}>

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
                    placeholder="Enter your password"
                    onChange={setPassword}
                />

                <div className="auth-form-options">
                    <label className="remember-option">
                        <input type="checkbox" />
                        <span>Remember me</span>
                    </label>

                    <Link to="/forgot-password">Forgot password?</Link>
                </div>

                {error && (
                    <div className="auth-error" role="alert">
                        {error}
                    </div>
                )}

                <button className="auth-submit" type="submit" disabled={loading}>
                    {loading ? "Signing in......" : "Sign in"}
                </button>

            </form>

        </AuthLayout>
    );
}