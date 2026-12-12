const mongoose = require("mongoose");

async function connectDB(dbUrl) {
	if (!dbUrl) {
		throw new Error("Database connection URL is required.");
	}
	await mongoose.connect(dbUrl);
	return mongoose.connection;
}

module.exports = { connectDB };
