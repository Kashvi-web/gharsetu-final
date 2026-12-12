const mongoose = require("mongoose");
const Listing = require("../models/listing");
const Review = require("../models/review");

async function createReview(req, res) {
	const { id } = req.params;
	if (!mongoose.isValidObjectId(id)) {
		req.flash("error", "Invalid listing ID.");
		return res.redirect("/listings");
	}

	const listing = await Listing.findById(id);
	if (!listing) {
		req.flash("error", "Listing not found.");
		return res.redirect("/listings");
	}

	const newReview = new Review(req.body.review);
	newReview.author = req.user._id;
	newReview.listing = listing._id;

	listing.reviews.push(newReview);
	await newReview.save();
	await listing.save();

	req.flash("success", "New Review Created!");
	return res.redirect(`/listings/${id}`);
}

async function destroyReview(req, res) {
	const { id, reviewId } = req.params;
	await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
	await Review.findByIdAndDelete(reviewId);
	req.flash("error", "Review Deleted!");
	return res.redirect(`/listings/${id}`);
}

module.exports = {
	createReview,
	destroyReview,
};
