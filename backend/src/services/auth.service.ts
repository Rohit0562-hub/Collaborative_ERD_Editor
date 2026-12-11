import { prisma } from "../config/prisma";
import { hashPassword, comparePasswords } from "../utils/password"; 

type RegisterData = {
    name: string;
    email: string;
    password: string;
};

export async function registerUser(data: RegisterData) {

    const existingUser = await prisma.user.findUnique({
        where: {
            email: data.email
        }
    });

    if (existingUser) {
        throw new Error("Email is already registered");
    }

    const hashedPassword = await hashPassword(data.password);

    const user = await prisma.user.create({
        data: {
            name: data.name,
            email: data.email,
            passwordHash: hashedPassword
        },
        select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
        }
    });

    return user;
}

export async function loginUser(email: string, password: string) {

    const user = await prisma.user.findUnique({
        where: {
            email: email
        }
    });

    if (!user) {
        throw new Error("Invalid email or password");
    }

    const passwordMatches = await comparePasswords(password, user.passwordHash);

    if (!passwordMatches) {
        throw new Error("Invalid email or password");
    }

    return {
        id: user.id,
        name: user.name,
        email: user.email
    };   
}