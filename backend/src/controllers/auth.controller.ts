import { Request, Response } from "express";
import jwt from "jsonwebtoken";

import { registerUser, loginUser } from "../services/auth.service";
import { registerSchema, loginSchema } from "../utils/auth.validation";
import { success } from "zod";
import { fail } from "node:assert";

function createToken(userId: string) {
    const secret = process.env.JWT_SECRET || "default_secret";

    if (!secret) {
        throw new Error("JWT_SECRET is not configured!");
    }

    return jwt.sign(
        {userId},
        secret,
        {expiresIn: "1d"}
    );
}

export async function register(req: Request, res: Response) {
    try {
        const validation = registerSchema.safeParse(req.body);

        if (!validation.success) {
            res.status(400).json({
                success: false,
                errors: validation.error.issues
            });
            return;
        }

        const user = await registerUser(validation.data);

        const token = createToken(user.id);

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
        });

        res.status(201).json({
            success: true,
            message: "Registration successful",
            user
        });

    } catch(error) {
        if (error instanceof Error && error.message === "Email already registered") {
            res.status(409).json({
                success: false,
                message: error.message
            });
            return;
        }

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
}

export async function login(req: Request, res: Response) {
    try {
        const validation = loginSchema.safeParse(req.body);

        if (!validation.success) {
            res.status(400).json({
                success: false,
                errors: validation.error.issues
            });
            return;
        }

        const user = await loginUser(
            validation.data.email,
            validation.data.password
        );

        const token = createToken(user.id);

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
        });

        res.status(200).json({
            success: true,
            message: "Login successful",
            user
        });

    } catch (error) {
        if (error instanceof Error && error.message === "Invalid email or password") {
            res.status(401).json({
                success: false,
                message: error.message
            });
            return;
        }

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
}

export function logout(req: Request, res: Response) {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
    });

    res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
}