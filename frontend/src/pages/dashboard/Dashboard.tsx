import { useAuth } from "../../context/AuthContext";

export default function Dashboard() {
    const { user, logout } = useAuth();

    return (
        <div>
            <h1>Project Dashboard</h1>

            <p>Welcome, {user?.name}</p>

            <button onClick={logout}>
                Sign out
            </button>
        </div>
    );
}
