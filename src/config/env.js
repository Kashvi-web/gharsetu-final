if (process.env.NODE_ENV !== "production") {
	require("dotenv").config();
}

function getConfig() {
	return {
		nodeEnv: process.env.NODE_ENV || "development",
		port: Number(process.env.PORT) || 8080,
		dbUrl:
			process.env.ATLASDB_URL ||
			process.env.MONGO_URL ||
			"mongodb://127.0.0.1:27017/GharSetu",
		sessionSecret: process.env.SECRET || "gharsetu-dev-secret-change-me",
		mapToken: process.env.MAP_TOKEN || "",
		cloudinary: {
			cloudName: process.env.CLOUD_NAME || "",
			apiKey: process.env.CLOUD_API_KEY || "",
			apiSecret: process.env.CLOUD_API_SECRET || "",
		},
		google: {
			clientID: process.env.GOOGLE_CLIENT_ID || "",
			clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
			callbackURL: process.env.GOOGLE_CALLBACK_URL || "",
		},
		facebook: {
			appID: process.env.FACEBOOK_APP_ID || "",
			appSecret: process.env.FACEBOOK_APP_SECRET || "",
			callbackURL: process.env.FACEBOOK_CALLBACK_URL || "",
		},
	};
}

module.exports = { getConfig };
