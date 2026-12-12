const express = require("express");
const passport = require("passport");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync");
const { upload } = require("../middleware/upload");
const {
	saveRedirectUrl,
	isLoggedIn,
	isProfileOwner,
} = require("../middleware/auth");
const {
	validateUser,
	validateUserUpdate,
	verifyUniqueEmail,
	verifyUpdatedEmail,
} = require("../middleware/validate");
const userController = require("../controllers/userController");

router
	.route("/signup")
	.get(userController.renderSignupForm)
	.post(
		verifyUniqueEmail,
		validateUser,
		wrapAsync(userController.signUser)
	);

router
	.route("/login")
	.get(userController.renderLoginForm)
	.post(
		saveRedirectUrl,
		passport.authenticate("local", {
			failureRedirect: "/login",
			failureFlash: true,
		}),
		userController.loginUser
	);

router.get("/logout", userController.logoutUser);

router.get(
	"/update-form/:id",
	isLoggedIn,
	wrapAsync(isProfileOwner),
	wrapAsync(userController.updateFormRender)
);

router.post(
	"/update-password/:id",
	isLoggedIn,
	wrapAsync(isProfileOwner),
	wrapAsync(userController.updatePassword)
);

router.post(
	"/update-account/:id",
	isLoggedIn,
	wrapAsync(isProfileOwner),
	wrapAsync(verifyUpdatedEmail),
	validateUserUpdate,
	wrapAsync(userController.updateAccount)
);

router.post(
	"/update-image/:id",
	isLoggedIn,
	wrapAsync(isProfileOwner),
	upload.single("image"),
	wrapAsync(userController.updateImage)
);

router
	.route("/change-image/:id")
	.get(
		isLoggedIn,
		wrapAsync(isProfileOwner),
		wrapAsync(userController.renderImageChangeForm)
	)
	.post(
		isLoggedIn,
		wrapAsync(isProfileOwner),
		upload.single("image"),
		wrapAsync(userController.updateImage)
	);

router.delete(
	"/delete/:id",
	isLoggedIn,
	wrapAsync(isProfileOwner),
	wrapAsync(userController.deleteAccount)
);

module.exports = router;
