const Listing = require("../models/listing");
const Review = require("../models/review");

async function profile(req, res) {
	const [allListing, allReview] = await Promise.all([
		Listing.find({ owner: req.user._id })
			.populate("owner")
			.sort({ _id: -1 }),
		Review.find({ author: req.user._id }),
	]);
	return res.render("profiles/profile.ejs", { allListing, allReview });
}

async function allListingDestroy(req, res) {
	const { id } = req.params;
	const result = await Listing.deleteMany({ owner: id });
	req.flash("error", `${result.deletedCount} listing(s) deleted!`);
	return res.redirect("/profile");
}

async function profileDestroyListing(req, res) {
	const { id } = req.params;
	await Listing.findByIdAndDelete(id);
	req.flash("error", "Listing Deleted!");
	return res.redirect("/profile");
}

async function allReviewDestroy(req, res) {
	const { id } = req.params;
	const allReviews = await Review.find({ author: id });

	for (const review of allReviews) {
		if (review.listing) {
			await Listing.findByIdAndUpdate(review.listing, {
				$pull: { reviews: review._id },
			});
		}
		await Review.findByIdAndDelete(review._id);
	}

	req.flash("error", `${allReviews.length} review(s) deleted!`);
	return res.redirect("/profile");
}

async function profileDestroyReview(req, res) {
	const { id, reviewId } = req.params;
	await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
	await Review.findByIdAndDelete(reviewId);
	req.flash("error", "Review Deleted!");
	return res.redirect("/profile");
}

module.exports = {
	profile,
	allListingDestroy,
	profileDestroyListing,
	allReviewDestroy,
	profileDestroyReview,
};
