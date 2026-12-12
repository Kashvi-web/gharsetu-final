const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const { getConfig } = require("./env");

const { cloudinary: cloudCfg } = getConfig();

if (cloudCfg.cloudName && cloudCfg.apiKey && cloudCfg.apiSecret) {
	cloudinary.config({
		cloud_name: cloudCfg.cloudName,
		api_key: cloudCfg.apiKey,
		api_secret: cloudCfg.apiSecret,
	});
}

const storage = new CloudinaryStorage({
	cloudinary,
	params: {
		folder: "Project",
		allowed_formats: ["png", "jpg", "jpeg"],
	},
});

module.exports = { cloudinary, storage };
