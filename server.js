const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

const connectDB = require("./configuration/db");

const authRoutes = require("./routes/authRoutes");
const itemRoutes = require("./routes/itemroutes");
const claimRoutes = require("./routes/claimroutes");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Connect to MongoDB
connectDB();

// API Home Route
app.get("/api", (req, res) => {
    res.json({
        success: true,
        message: "Campus Lost and Found Portal API is running!"
    });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/claims", claimRoutes);

// Home route
app.get("/", (req, res) => {
    res.send(`
        <h1>Campus Lost and Found Portal</h1>
        <p>Backend server is running successfully!</p>
    `);
});

// 404 Route
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});