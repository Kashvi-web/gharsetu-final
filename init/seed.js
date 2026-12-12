const mongoose = require("mongoose");
const { getConfig } = require("../src/config/env");
const { connectDB } = require("../src/config/db");
const Listing = require("../src/models/listing");
const initData = require("./data");

const CATEGORIES = [
	"All",
	"PG",
	"Flat",
	"Villa",
	"Plot",
	"1BHK",
	"2BHK",
	"3BHK",
];

function pickRandomCategory() {
	return CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
}

async function seedDatabase() {
	const { dbUrl } = getConfig();
	const defaultOwnerId =
		process.env.SEED_OWNER_ID || "67e5906e06a65116e5d1b41a";

	await connectDB(dbUrl);
	console.log("Connected to MongoDB for seeding");

	await Listing.deleteMany({});
	const seededListings = initData.data.map((item) => ({
		...item,
		owner: defaultOwnerId,
		price: item.price * 25,
		category: [pickRandomCategory(), pickRandomCategory()],
	}));

	await Listing.insertMany(seededListings);
	console.log(`Seeded ${seededListings.length} listings successfully.`);
	await mongoose.connection.close();
}

seedDatabase().catch((err) => {
	console.error("Database seeding failed:", err);
	process.exit(1);
});
