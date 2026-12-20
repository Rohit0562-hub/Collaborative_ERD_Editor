import type {
    LoginData, 
    RegisterData, 
    AuthResponse,
    User
} from "../types/auth";

const API_URL = import.meta.env.VITE_API_URL;

async function handleResponse(response: Response): Promise<AuthResponse> {
    const data = await response.json();

    if(!response) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}

export async function register (data: RegisterData): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(data)
    });

    return handleResponse(response);
}

export async function login (data: LoginData): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(data)
    });

    return handleResponse(response);
}

export async function logout(): Promise<void> {
    const response = await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
    });
    if (!response.ok) {
        throw new Error("Logout Failed!");
    }
}

export async function getCurrentUser(): Promise<User> {
    const resposne = await fetch(`${API_URL}/users/me`, {
        method: "GET",
        credentials: "include",
    });

    if (!resposne.ok) {
        throw new Error("User not authenticated");
    }

    const data = await resposne.json();
    return data.user;
}

