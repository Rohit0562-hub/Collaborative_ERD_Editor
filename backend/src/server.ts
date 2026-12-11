import express from "express";
import cors from "cors";
import { prisma } from "./config/prisma";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";

const app = express();

app.use(cors({
    origin: "http://localhost:3000",
    credentials: true,
}));

app.use(express.json());
app.use(cookieParser());


const PORT = process.env.PORT || 5000;

// Basic server test
app.get("/", (req, res) => {
    res.send("Collaborative ERD Backend is running!");
});

// Database connection test
app.get("/api/health/db", async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;

        res.status(200).json({
            success: true,
            message: "PostgreSQL connection successful!"
        });

    } catch (error) {
        console.error("Database connection failed:", error);

        res.status(500).json({
            success: false,
            message: "PostgreSQL connection failed."
        });
    }
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});