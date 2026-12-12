const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review");

const listingSchema = new Schema({
	title: {
		type: String,
		required: true,
		unique: true,
		trim: true,
	},
	description: {
		type: String,
		trim: true,
	},
	image: {
		url: String,
		filename: String,
	},
	price: {
		type: Number,
		min: 0,
	},
	location: {
		type: String,
		trim: true,
	},
	country: {
		type: String,
		trim: true,
	},
	reviews: [
		{
			type: Schema.Types.ObjectId,
			ref: "Review",
		},
	],
	owner: {
		type: Schema.Types.ObjectId,
		ref: "User",
	},
	geometry: {
		type: {
			type: String,
			enum: ["Point"],
			required: true,
		},
		coordinates: {
			type: [Number],
			required: true,
		},
	},
	category: {
		type: [String],
		default: [],
	},
});

listingSchema.post("findOneAndDelete", async (listing) => {
	if (listing && listing.reviews?.length) {
		await Review.deleteMany({ _id: { $in: listing.reviews } });
	}
});

listingSchema.pre(
	"deleteMany",
	{ document: false, query: true },
	async function () {
		const listings = await this.model.find(this.getFilter());
		const reviewIds = listings.flatMap((listing) => listing.reviews);
		if (reviewIds.length) {
			await Review.deleteMany({ _id: { $in: reviewIds } });
		}
	}
);

module.exports = mongoose.model("Listing", listingSchema);
