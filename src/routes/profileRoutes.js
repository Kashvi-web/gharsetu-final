const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync");
const {
	isLoggedIn,
	isListingOwner,
	isOwnerAllListings,
	isReviewAuthorProfile,
	isAllReviewsAuthor,
} = require("../middleware/auth");
const profileController = require("../controllers/profileController");

router.get("/", isLoggedIn, wrapAsync(profileController.profile));

router.delete(
	"/all-listings-delete/:id",
	isLoggedIn,
	wrapAsync(isOwnerAllListings),
	wrapAsync(profileController.allListingDestroy)
);

router.delete(
	"/listing/:id",
	isLoggedIn,
	wrapAsync(isListingOwner),
	wrapAsync(profileController.profileDestroyListing)
);

router.delete(
	"/all-reviews-delete/:id",
	isLoggedIn,
	wrapAsync(isAllReviewsAuthor),
	wrapAsync(profileController.allReviewDestroy)
);

router.delete(
	"/review/:id/:reviewId",
	isLoggedIn,
	wrapAsync(isReviewAuthorProfile),
	wrapAsync(profileController.profileDestroyReview)
);

module.exports = router;
