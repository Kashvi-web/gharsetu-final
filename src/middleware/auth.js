const mongoose = require("mongoose");
const Listing = require("../models/listing");
const Review = require("../models/review");
const User = require("../models/user");
const ExpressError = require("../utils/ExpressError");

function isLoggedIn(req, res, next) {
	if (!req.isAuthenticated()) {
		req.session.redirectUrl = req.originalUrl;
		req.flash("error", "You must be logged in.");
		return res.redirect("/login");
	}
	return next();
}

function saveRedirectUrl(req, res, next) {
	if (req.session.redirectUrl) {
		res.locals.redirectUrl = req.session.redirectUrl;
		delete req.session.redirectUrl;
	}
	return next();
}

async function isListingOwner(req, res, next) {
	const { id } = req.params;
	if (!mongoose.isValidObjectId(id)) {
		return next(new ExpressError(400, "Invalid listing ID."));
	}

	const listing = await Listing.findById(id);
	if (!listing) {
		req.flash("error", "Listing you requested does not exist.");
		return res.redirect("/listings");
	}

	if (!listing.owner || !listing.owner.equals(res.locals.currUser._id)) {
		req.flash("error", "You are not the owner of this listing.");
		return res.redirect(`/listings/${id}`);
	}

	return next();
}

async function isOwnerAllListings(req, res, next) {
	const { id } = req.params;
	if (!mongoose.isValidObjectId(id)) {
		return next(new ExpressError(400, "Invalid user ID."));
	}

	if (!res.locals.currUser._id.equals(id)) {
		req.flash("error", "You are not authorized to delete these listings.");
		return res.redirect("/listings");
	}

	const listing = await Listing.findOne({ owner: id });
	if (!listing) {
		req.flash("error", "You don't have any listings.");
		return res.redirect("/profile");
	}

	return next();
}

function createReviewAuthorCheck(redirectTarget = "listing") {
	return async (req, res, next) => {
		const { id, reviewId } = req.params;
		if (!mongoose.isValidObjectId(reviewId)) {
			return next(new ExpressError(400, "Invalid review ID."));
		}

		const review = await Review.findById(reviewId);
		const fallbackUrl =
			redirectTarget === "profile" ? "/profile" : `/listings/${id}`;

		if (!review) {
			req.flash("error", "Review not found.");
			return res.redirect(fallbackUrl);
		}

		if (!review.author || !review.author.equals(res.locals.currUser._id)) {
			req.flash("error", "You are not the author of this review.");
			return res.redirect(
				redirectTarget === "profile" ? "/listings" : `/listings/${id}`
			);
		}

		return next();
	};
}

async function isAllReviewsAuthor(req, res, next) {
	const { id } = req.params;
	if (!mongoose.isValidObjectId(id)) {
		return next(new ExpressError(400, "Invalid user ID."));
	}

	if (!res.locals.currUser._id.equals(id)) {
		req.flash("error", "You are not authorized to delete these reviews.");
		return res.redirect("/listings");
	}

	const review = await Review.findOne({ author: id });
	if (!review) {
		req.flash("error", "You don't have any reviews.");
		return res.redirect("/profile");
	}

	return next();
}

async function isProfileOwner(req, res, next) {
	const { id } = req.params;
	if (!mongoose.isValidObjectId(id)) {
		return next(new ExpressError(400, "Invalid profile ID."));
	}

	const user = await User.findById(id);
	if (!user) {
		req.flash("error", "User profile not found.");
		return res.redirect("/listings");
	}

	if (!user._id.equals(res.locals.currUser._id)) {
		req.flash("error", "You are not the profile owner.");
		return res.redirect("/profile");
	}

	return next();
}

module.exports = {
	isLoggedIn,
	saveRedirectUrl,
	isListingOwner,
	isOwnerAllListings,
	isReviewAuthor: createReviewAuthorCheck("listing"),
	isReviewAuthorProfile: createReviewAuthorCheck("profile"),
	isAllReviewsAuthor,
	isProfileOwner,
};
