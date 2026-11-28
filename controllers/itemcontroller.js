const Item = require("../models/item");

// ==================================
// CREATE ITEM
// ==================================

exports.createItem = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            location,
            date,
            listingType
        } = req.body;

        if (
            !title ||
            !description ||
            !category ||
            !location ||
            !date ||
            !listingType
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        if (!["Lost", "Found"].includes(listingType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing type"
            });
        }

        const item = await Item.create({
            title,
            description,
            category,
            location,
            date,
            listingType,
            image: "",
            status: "Available",
            reportedBy: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Item reported successfully!",
            item
        });

    } catch (error) {
        console.error("Create Item Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// GET ALL ITEMS
// ==================================

exports.getAllItems = async (req, res) => {
    try {
        const items = await Item.find()
            .populate("reportedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            items
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// GET SINGLE ITEM
// ==================================

exports.getSingleItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id)
            .populate("reportedBy", "name email");

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        res.status(200).json({
            success: true,
            item
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// SEARCH ITEMS
// ==================================

exports.searchItems = async (req, res) => {
    try {
        const { keyword, category, location, listingType } = req.query;

        let query = {};

        if (keyword) {
            query.$or = [
                { title: { $regex: keyword, $options: "i" } },
                { description: { $regex: keyword, $options: "i" } }
            ];
        }

        if (category) {
            query.category = {
                $regex: category,
                $options: "i"
            };
        }

        if (location) {
            query.location = {
                $regex: location,
                $options: "i"
            };
        }

        if (listingType) {
            query.listingType = listingType;
        }

        const items = await Item.find(query)
            .populate("reportedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            items
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// UPDATE ITEM
// ==================================

exports.updateItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        const isOwner =
            item.reportedBy.toString() === req.user.id.toString();

        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to update this item"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "category",
            "location",
            "date",
            "listingType",
            "status"
        ];

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                item[field] = req.body[field];
            }
        });

        await item.save();

        res.status(200).json({
            success: true,
            message: "Item updated successfully",
            item
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ==================================
// DELETE ITEM
// ==================================

exports.deleteItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        const isOwner =
            item.reportedBy.toString() === req.user.id.toString();

        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to delete this item"
            });
        }

        await Item.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: "Item deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};