const express = require("express");
const router = express.Router();

const {
    createClaim,
    getMyClaims,
    getAllClaims,
    updateClaimStatus
} = require("../controllers/claimcontroller");

const authMiddleware = require("../middleware/authmiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// All claim routes require login
router.use(authMiddleware);

// Create a claim
router.post("/", createClaim);

// Get logged-in user's claims
router.get("/myclaims", getMyClaims);

// Admin: get all claims
router.get("/", adminMiddleware, getAllClaims);

// Admin: approve or reject a claim
router.put("/:id", adminMiddleware, updateClaimStatus);

module.exports = router;