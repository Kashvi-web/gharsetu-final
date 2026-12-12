const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose");

const userSchema = new Schema({
	email: {
		type: String,
		required: true,
		trim: true,
	},
	fName: {
		type: String,
		required: true,
		trim: true,
	},
	lName: {
		type: String,
		trim: true,
	},
	image: {
		url: String,
		filename: String,
	},
	providerId: String,
	provider: String,
});

userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User", userSchema);
