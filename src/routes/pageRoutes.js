const express = require("express");
const router = express.Router();
const pageController = require("../controllers/pageController");

router.get("/", pageController.redirectHome);
router.get("/area-converter", pageController.renderAreaConverter);
router.get("/buy-vs-rent", pageController.renderBuyVsRent);

module.exports = router;
