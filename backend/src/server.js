const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { rateLimit } = require("express-rate-limit");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");

const aiRoutes = require("./routes/aiRoutes");

const diagnosisRoutes = require("./routes/diagnosisRoutes");

const adminRoutes = require("./routes/adminRoutes");

const app = express();

// Middlewares
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}));
app.use(express.json({ limit: "1mb" }));

const generalRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use("/api", generalRateLimiter);

// Authentication routes
app.use("/api/auth", authRoutes);

app.use("/api/ai", aiRoutes);

app.use("/api/diagnoses", diagnosisRoutes);

app.use("/api/admin", adminRoutes);

// Health check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "FixFirst AI Backend is running!"
    });
});

// Start server after database connection
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();