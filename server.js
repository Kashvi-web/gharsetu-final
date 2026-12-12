const { getConfig } = require("./src/config/env");
const { connectDB } = require("./src/config/db");
const { createApp } = require("./src/app");

async function startServer() {
	const config = getConfig();

	try {
		await connectDB(config.dbUrl);
		console.log("Connected to MongoDB");
	} catch (err) {
		console.error("Failed to connect to MongoDB:", err);
		process.exit(1);
	}

	const app = createApp();
	app.listen(config.port, () => {
		console.log(`GharSetu server listening on port ${config.port}`);
	});
}

startServer();
