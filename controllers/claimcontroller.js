const Claim = require("../models/Claim");
const Item = require("../models/item");

// 1. CREATE A CLAIM
exports.createClaim = async (req, res) => {
    try {
        const { item, description, contactNumber } = req.body;

        if (!item || !description || !contactNumber) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const foundItem = await Item.findById(item);

        if (!foundItem) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (foundItem.listingType !== "Found") {
            return res.status(400).json({
                message: "You can only claim found items"
            });
        }

        if (foundItem.status !== "Available") {
            return res.status(400).json({
                message: "This item is not available"
            });
        }

        const existingClaim = await Claim.findOne({
            item,
            claimedBy: req.user.id,
            status: "Pending"
        });

        if (existingClaim) {
            return res.status(409).json({
                message: "You have already submitted a claim for this item"
            });
        }

        const claim = await Claim.create({
            item,
            claimedBy: req.user.id,
            description,
            contactNumber
        });

        res.status(201).json({
            message: "Claim submitted successfully",
            claim
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to submit claim",
            error: error.message
        });
    }
};


// 2. GET MY CLAIMS
exports.getMyClaims = async (req, res) => {
    try {
        const claims = await Claim.find({
            claimedBy: req.user.id
        })
            .populate("item")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: claims.length,
            claims
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch your claims",
            error: error.message
        });
    }
};


// 3. GET ALL CLAIMS (ADMIN)
exports.getAllClaims = async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Access denied. Admin only."
            });
        }

        const claims = await Claim.find()
            .populate("item")
            .populate("claimedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: claims.length,
            claims
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch claims",
            error: error.message
        });
    }
};


// 4. UPDATE CLAIM STATUS (ADMIN)
exports.updateClaimStatus = async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Access denied. Admin only."
            });
        }

        const { status } = req.body;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Invalid claim status"
            });
        }

        const claim = await Claim.findById(req.params.id);

        if (!claim) {
            return res.status(404).json({
                message: "Claim not found"
            });
        }

        if (claim.status !== "Pending") {
            return res.status(400).json({
                message: "This claim has already been processed"
            });
        }

        claim.status = status;
        await claim.save();

        if (status === "Approved") {
            await Item.findByIdAndUpdate(claim.item, {
                status: "Claimed"
            });
        }

        res.status(200).json({
            message: "Claim status updated successfully",
            claim
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update claim status",
            error: error.message
        });
    }
};