const passport = require("passport");
const LocalStrategy = require("passport-local");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const FacebookStrategy = require("passport-facebook").Strategy;
const User = require("../models/user");
const { getConfig } = require("./env");

let configured = false;

function isGoogleAuthEnabled() {
	const { google } = getConfig();
	return Boolean(google.clientID && google.clientSecret && google.callbackURL);
}

function isFacebookAuthEnabled() {
	const { facebook } = getConfig();
	return Boolean(
		facebook.appID && facebook.appSecret && facebook.callbackURL
	);
}

function configurePassport() {
	if (configured) {
		return passport;
	}

	passport.use(new LocalStrategy(User.authenticate()));
	passport.serializeUser(User.serializeUser());
	passport.deserializeUser(User.deserializeUser());

	const { google, facebook } = getConfig();

	if (isGoogleAuthEnabled()) {
		passport.use(
			new GoogleStrategy(
				{
					clientID: google.clientID,
					clientSecret: google.clientSecret,
					callbackURL: google.callbackURL,
				},
				async (_accessToken, _refreshToken, profile, cb) => {
					try {
						const existingUser = await User.findOne({
							providerId: profile.id,
						});
						if (existingUser) {
							return cb(null, existingUser);
						}

						const givenName = profile._json?.given_name || "user";
						const familyName = profile._json?.family_name || "";
						const suffix = Math.floor(Math.random() * 501) + 500;
						const pictureUrl = profile._json?.picture
							? profile._json.picture.replace("=s96-c", "=s400-c")
							: "";

						const newUser = new User({
							providerId: profile.id,
							provider: "google",
							fName: givenName,
							lName: familyName,
							email:
								profile._json?.email ||
								`google${suffix}@example.com`,
							username: `${givenName.toLowerCase()}${suffix}`,
							image: {
								url: pictureUrl,
								filename: `google${profile.id}`,
							},
						});

						const googleUser = await newUser.save();
						return cb(null, googleUser);
					} catch (err) {
						return cb(err);
					}
				}
			)
		);
	}

	if (isFacebookAuthEnabled()) {
		passport.use(
			new FacebookStrategy(
				{
					clientID: facebook.appID,
					clientSecret: facebook.appSecret,
					callbackURL: facebook.callbackURL,
					profileFields: ["id", "displayName", "photos", "emails"],
				},
				async (_accessToken, _refreshToken, profile, cb) => {
					try {
						const existingUser = await User.findOne({
							providerId: profile.id,
						});
						if (existingUser) {
							return cb(null, existingUser);
						}

						const fullName =
							profile._json?.name || profile.displayName || "User";
						const nameParts = fullName.trim().split(/\s+/);
						const firstName = nameParts[0] || "user";
						const lastName = nameParts.slice(1).join(" ");
						const suffix = Math.floor(Math.random() * 501) + 500;

						const newUser = new User({
							providerId: profile.id,
							provider: "facebook",
							fName: firstName,
							lName: lastName,
							email:
								profile._json?.email ||
								`facebook${suffix}@example.com`,
							username: `${firstName.toLowerCase()}${suffix}`,
							image: {
								url: `https://graph.facebook.com/${profile.id}/picture?type=large`,
								filename: `facebook${profile.id}`,
							},
						});

						const facebookUser = await newUser.save();
						return cb(null, facebookUser);
					} catch (err) {
						return cb(err);
					}
				}
			)
		);
	}

	configured = true;
	return passport;
}

module.exports = {
	configurePassport,
	isGoogleAuthEnabled,
	isFacebookAuthEnabled,
};
