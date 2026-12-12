const express = require("express");
const router = express.Router();

const pageRoutes = require("./pageRoutes");
const authRoutes = require("./authRoutes");
const oauthRoutes = require("./oauthRoutes");
const profileRoutes = require("./profileRoutes");
const listingRoutes = require("./listingRoutes");
const reviewRoutes = require("./reviewRoutes");

router.use("/auth", oauthRoutes);
router.use("/", pageRoutes);
router.use("/", authRoutes);
router.use("/profile", profileRoutes);
router.use("/listings", listingRoutes);
router.use("/listings/:id/reviews", reviewRoutes);

module.exports = router;
