import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode
} from "react";

import type { User, LoginData, RegisterData } from "../types/auth";

import {
    login as loginRequest,
    register as registerRequest,
    logout as logoutRequest,
    getCurrentUser
} from "../services/auth.service";

type AuthContextType = {
    user: User | null;
    loading: boolean;
    isAuthenticated: boolean;
    login: (data: LoginData) => Promise<void>;
    register: (data: RegisterData) => Promise<void>;
    logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined> (undefined);

type AuthProviderProps = {
    children: ReactNode;
};

export function AuthProvider ({children}: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function checkAuth() {
            try {
                const currentUser = await getCurrentUser();
                setUser(currentUser);
            } catch {
                setUser(null);
            } finally {
                setLoading(false);
            }
        }

        checkAuth();
    }, []);

    async function login(data: LoginData) {
        const response = await loginRequest(data);

        if (response.user) {
            setUser(response.user);
        }
    }

    async function register(data: RegisterData) {
        const response = await registerRequest(data);

        if (response.user) {
            setUser(response.user);
        }
    }

    async function logout() {
        await logoutRequest();
        setUser(null);
    }

    const value: AuthContextType = {
        user,
        loading,
        isAuthenticated: user !== null,
        login, 
        register,
        logout
    };

    return(<AuthContext.Provider value={value}>{children}</AuthContext.Provider>);
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}