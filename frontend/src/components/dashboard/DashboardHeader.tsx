import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function DashboardHeader() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [error, setError] = useState("");

    async function handleLogout() {
        try {
            await logout();
            navigate("/login");

        } catch {
            setError("Unable to sign out. Please try again!");
        }
    }

    const initials = user?.name
        ? user.name.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase(): "U";

    return (
        <header className="dashboard-header">
            <div className="dashboard-brand">
                <div className="brand-logo">S</div>

                <div className="brand-info">
                    <h2>SchemaSync</h2>
                    <span>COLLABORATIVE ERD WORKSPACE</span>
                </div>
            </div>

            <div className="header-right">
                <button className="help-button">
                    Help
                </button>

                <div className="header-user">
                    <div className="user-avatar">
                        {initials}
                    </div>

                    <div className="user-info">
                        <span className="user-name">
                            {user?.name}
                        </span>
                        <span className="user-workspace">
                            Personal Workspace
                        </span>
                    </div>
                </div>

                <button className="signout-button" onClick={handleLogout}>
                    Sign Out
                </button>
            </div>

            {error && (
                <p className="logout-error">{error}</p>
            )}

        </header>
    );
}