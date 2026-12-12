const User = require("../models/user");
const ExpressError = require("../utils/ExpressError");
const {
	listingSchema,
	reviewSchema,
	userSchema,
	userUpdateSchema,
} = require("../validators/schemas");

function formatJoiErrors(error) {
	return error.details.map((el) => el.message).join(", ");
}

function validateListing(req, _res, next) {
	const { error } = listingSchema.validate(req.body);
	if (error) {
		return next(new ExpressError(400, formatJoiErrors(error)));
	}
	return next();
}

function validateReview(req, _res, next) {
	const { error } = reviewSchema.validate(req.body);
	if (error) {
		return next(new ExpressError(400, formatJoiErrors(error)));
	}
	return next();
}

function validateUserWith(schema) {
	return (req, res, next) => {
		const { error } = schema.validate(req.body);
		if (error) {
			req.flash("error", formatJoiErrors(error));
			const redirectTo = req.user
				? `/update-form/${req.user._id}`
				: "/signup";
			return res.redirect(redirectTo);
		}
		return next();
	};
}

async function verifyUniqueEmail(req, res, next) {
	const email = req.body?.email?.trim();
	if (!email) {
		return next();
	}

	const existingUser = await User.findOne({ email });
	if (!existingUser) {
		return next();
	}

	req.flash("error", "Account with that email address already exists.");
	return res.redirect(req.user ? `/update-form/${req.user._id}` : "/signup");
}

async function verifyUpdatedEmail(req, res, next) {
	const email = req.body?.email?.trim();
	if (!email) {
		return next();
	}

	const existingUsers = await User.find({ email });
	const isSameUserEmail =
		existingUsers.length === 0 ||
		(existingUsers.length === 1 &&
			req.user &&
			existingUsers[0]._id.equals(req.user._id));

	if (isSameUserEmail) {
		return next();
	}

	req.flash("error", "Account with that email address already exists.");
	return res.redirect(req.user ? `/update-form/${req.user._id}` : "/signup");
}

module.exports = {
	validateListing,
	validateReview,
	validateUser: validateUserWith(userSchema),
	validateUserUpdate: validateUserWith(userUpdateSchema),
	verifyUniqueEmail,
	verifyUpdatedEmail,
};
