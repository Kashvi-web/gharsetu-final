const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync");
const { upload } = require("../middleware/upload");
const { isLoggedIn, isListingOwner } = require("../middleware/auth");
const { validateListing } = require("../middleware/validate");
const listingController = require("../controllers/listingController");

router.get("/filter/:id", wrapAsync(listingController.filter));
router.get("/filterbtn", listingController.filterbtn);
router.get("/search", wrapAsync(listingController.search));

router
	.route("/")
	.get(wrapAsync(listingController.index))
	.post(
		isLoggedIn,
		upload.single("listing[image]"),
		validateListing,
		wrapAsync(listingController.createListing)
	);

router.get("/new", isLoggedIn, listingController.renderNewForm);

router
	.route("/:id")
	.get(wrapAsync(listingController.showListing))
	.put(
		isLoggedIn,
		wrapAsync(isListingOwner),
		upload.single("listing[image]"),
		validateListing,
		wrapAsync(listingController.updateListing)
	)
	.delete(
		isLoggedIn,
		wrapAsync(isListingOwner),
		wrapAsync(listingController.destroyListing)
	);

router.get(
	"/:id/edit",
	isLoggedIn,
	wrapAsync(isListingOwner),
	wrapAsync(listingController.renderEditForm)
);

module.exports = router;
