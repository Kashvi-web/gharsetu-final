const express = require("express");
const passport = require("passport");
const router = express.Router();
const {
	isGoogleAuthEnabled,
	isFacebookAuthEnabled,
} = require("../config/passport");

function ensureProviderEnabled(checkFn, providerLabel) {
	return (req, res, next) => {
		if (!checkFn()) {
			req.flash("error", `${providerLabel} login is not configured.`);
			return res.redirect("/login");
		}
		return next();
	};
}

router.get(
	"/google",
	ensureProviderEnabled(isGoogleAuthEnabled, "Google"),
	passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get(
	"/google/callback",
	ensureProviderEnabled(isGoogleAuthEnabled, "Google"),
	passport.authenticate("google", { failureRedirect: "/login" }),
	(_req, res) => res.redirect("/")
);

router.get(
	"/facebook",
	ensureProviderEnabled(isFacebookAuthEnabled, "Facebook"),
	passport.authenticate("facebook", {
		authType: "reauthenticate",
		display: "popup",
		scope: ["email", "basic_info", "user_photos"],
		profileFields: ["id", "displayName", "photos", "emails"],
	})
);

router.get(
	"/facebook/callback",
	ensureProviderEnabled(isFacebookAuthEnabled, "Facebook"),
	passport.authenticate("facebook", { failureRedirect: "/login" }),
	(_req, res) => res.redirect("/")
);

module.exports = router;
