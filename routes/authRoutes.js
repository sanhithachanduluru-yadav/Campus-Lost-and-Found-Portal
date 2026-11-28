const express = require("express");
const router = express.Router();

const {
    register,
    login,
    logout
} = require("../controllers/authcontroller");

const authMiddleware = require("../middleware/authmiddleware");

// Register
router.post("/register", register);

// Login
router.post("/login", login);

// Logout
router.post("/logout", authMiddleware, logout);

module.exports = router;