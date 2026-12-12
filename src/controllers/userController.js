const User = require("../models/user");
const Listing = require("../models/listing");
const Review = require("../models/review");

function renderSignupForm(_req, res) {
	return res.render("users/signup");
}

async function signUser(req, res, next) {
	try {
		const { fName, lName, username, email, password } = req.body;
		const newUser = new User({ fName, lName, email, username });
		const registeredUser = await User.register(newUser, password);

		return req.login(registeredUser, (err) => {
			if (err) {
				return next(err);
			}
			req.flash("success", "Welcome to GharSetu! Account created.");
			return res.redirect("/listings");
		});
	} catch (err) {
		req.flash("error", err.message);
		return res.redirect("/signup");
	}
}

function renderLoginForm(_req, res) {
	return res.render("users/login");
}

function loginUser(_req, res) {
	req.flash("success", "Welcome back to GharSetu!");
	const redirectUrl = res.locals.redirectUrl || "/listings";
	return res.redirect(redirectUrl);
}

function logoutUser(req, res, next) {
	req.logout((err) => {
		if (err) {
			return next(err);
		}
		req.flash("success", "You are logged out!");
		return res.redirect("/listings");
	});
}

async function updateFormRender(req, res) {
	const user = await User.findById(req.params.id);
	if (!user) {
		req.flash("error", "User not found.");
		return res.redirect("/listings");
	}
	return res.render("users/update.ejs", { user });
}

async function updateAccount(req, res) {
	try {
		const { id } = req.params;
		const { fName, lName, username, email } = req.body;
		await User.findByIdAndUpdate(
			id,
			{ fName, lName, username, email },
			{ runValidators: true }
		);
		req.flash("success", "Your account was updated successfully.");
		return res.redirect("/profile");
	} catch (err) {
		req.flash("error", err.message);
		return res.redirect(`/update-form/${req.user._id}`);
	}
}

async function updatePassword(req, res) {
	try {
		const user = await User.findById(req.params.id);
		if (!user) {
			req.flash("error", "User not found.");
			return res.redirect("/listings");
		}
		await user.changePassword(
			req.body.oldPassword,
			req.body.newPassword
		);
		await user.save();
		req.flash("success", "Your password has been updated.");
		return res.redirect("/profile");
	} catch (_err) {
		req.flash("error", "Old password doesn't match.");
		return res.redirect(`/update-form/${req.user._id}`);
	}
}

async function renderImageChangeForm(req, res) {
	const user = await User.findById(req.params.id);
	if (!user) {
		req.flash("error", "User not found.");
		return res.redirect("/listings");
	}
	return res.render("users/changeImage.ejs", { user });
}

async function updateImage(req, res) {
	try {
		if (!req.file) {
			req.flash("error", "Please select an image to upload.");
			return res.redirect(`/change-image/${req.user._id}`);
		}

		const user = await User.findById(req.params.id);
		if (!user) {
			req.flash("error", "User not found.");
			return res.redirect("/listings");
		}

		user.image = {
			url: req.file.path,
			filename: req.file.filename,
		};
		await user.save();
		req.flash("success", "Your profile image has been updated.");
		return res.redirect("/profile");
	} catch (err) {
		req.flash("error", err.message);
		return res.redirect(`/update-form/${req.user._id}`);
	}
}

async function deleteAccount(req, res, next) {
	try {
		const { id } = req.params;
		await Listing.deleteMany({ owner: id });
		await Review.deleteMany({ author: id });
		await User.findByIdAndDelete(id);

		return req.logout((err) => {
			if (err) {
				return next(err);
			}
			req.flash("error", "Your account has been deleted.");
			return res.redirect("/listings");
		});
	} catch (err) {
		req.flash("error", err.message);
		return res.redirect("/listings");
	}
}

module.exports = {
	renderSignupForm,
	signUser,
	renderLoginForm,
	loginUser,
	logoutUser,
	updateFormRender,
	updateAccount,
	updatePassword,
	renderImageChangeForm,
	updateImage,
	deleteAccount,
};
