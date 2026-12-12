const path = require("path");
const express = require("express");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");

const { getConfig } = require("./config/env");
const { configurePassport } = require("./config/passport");
const ExpressError = require("./utils/ExpressError");
const routes = require("./routes");

function createSessionConfig({ dbUrl, sessionSecret, useMongoStore }) {
	const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
	const sessionOptions = {
		secret: sessionSecret,
		resave: false,
		saveUninitialized: false,
		cookie: {
			maxAge: sevenDaysMs,
			httpOnly: true,
		},
	};

	if (useMongoStore && dbUrl) {
		const store = MongoStore.create({
			mongoUrl: dbUrl,
			crypto: { secret: sessionSecret },
			touchAfter: 24 * 3600,
		});
		store.on("error", (err) => {
			console.error("Mongo session store error:", err);
		});
		sessionOptions.store = store;
	}

	return sessionOptions;
}

function createApp(options = {}) {
	const config = getConfig();
	const useMongoStore = options.useMongoStore ?? true;

	const app = express();

	app.engine("ejs", ejsMate);
	app.set("view engine", "ejs");
	app.set("views", path.join(__dirname, "../views"));

	app.use(express.urlencoded({ extended: true }));
	app.use(methodOverride("_method"));
	app.use(express.static(path.join(__dirname, "../public")));

	app.use(
		session(
			createSessionConfig({
				dbUrl: config.dbUrl,
				sessionSecret: config.sessionSecret,
				useMongoStore,
			})
		)
	);
	app.use(flash());

	const passport = configurePassport();
	app.use(passport.initialize());
	app.use(passport.session());

	app.use((req, res, next) => {
		res.locals.success = req.flash("success");
		res.locals.error = req.flash("error");
		res.locals.currUser = req.user;
		next();
	});

	app.use("/", routes);

	app.all("*", (_req, _res, next) => {
		next(new ExpressError(404, "Page Not Found!"));
	});

	app.use((err, _req, res, _next) => {
		const statusCode =
			Number.isInteger(err.statusCode) && err.statusCode >= 400
				? err.statusCode
				: 500;
		const message = err.message || "Something went wrong!";
		res.status(statusCode).render("listings/error.ejs", { message });
	});

	return app;
}

module.exports = { createApp };
