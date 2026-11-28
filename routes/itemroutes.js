const express = require("express");
const router = express.Router();

const {
    createItem,
    getAllItems,
    getSingleItem,
    searchItems,
    updateItem,
    deleteItem
} = require("../controllers/itemcontroller");

const authMiddleware = require("../middleware/authmiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Search items
router.get("/search", searchItems);

// Get all items
router.get("/", getAllItems);

// Get single item
router.get("/:id", getSingleItem);

// Create item
router.post("/", authMiddleware, createItem);

// Update item
router.put("/:id", authMiddleware, updateItem);

// Delete item (admin only)
router.delete("/:id", authMiddleware, adminMiddleware, deleteItem);

module.exports = router;