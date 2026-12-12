const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const { PassThrough } = require("node:stream");

const { createApp } = require("../src/app");
const { escapeRegex } = require("../src/utils/regex");
const { geocodeLocation, DEFAULT_GEOMETRY } = require("../src/utils/geocoding");
const {
	listingSchema,
	reviewSchema,
	userSchema,
	userUpdateSchema,
} = require("../src/validators/schemas");
const Review = require("../src/models/review");
const {
	isGoogleAuthEnabled,
	isFacebookAuthEnabled,
} = require("../src/config/passport");

function dispatch(app, path, method = "GET") {
	return new Promise((resolve, reject) => {
		const socket = new PassThrough();
		const req = new http.IncomingMessage(socket);
		req.method = method;
		req.url = path;
		req.headers = { host: "localhost" };

		const res = new http.ServerResponse(req);
		const chunks = [];
		const originalWrite = res.write.bind(res);
		const originalEnd = res.end.bind(res);

		res.write = (chunk, encoding, cb) => {
			if (chunk) {
				chunks.push(
					Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding)
				);
			}
			return originalWrite(chunk, encoding, cb);
		};

		res.end = (chunk, encoding, cb) => {
			if (chunk) {
				chunks.push(
					Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding)
				);
			}
			const result = originalEnd(chunk, encoding, cb);
			resolve({
				status: res.statusCode,
				headers: res.getHeaders(),
				body: Buffer.concat(chunks).toString("utf8"),
			});
			return result;
		};

		res.assignSocket(socket);
		app.handle(req, res, reject);
	});
}

test("escapeRegex escapes special regex metacharacters", () => {
	assert.equal(escapeRegex("a+b*(c)?[d]"), "a\\+b\\*\\(c\\)\\?\\[d\\]");
});

test("geocodeLocation returns default coordinates when MAP_TOKEN is unset", async () => {
	const prevToken = process.env.MAP_TOKEN;
	delete process.env.MAP_TOKEN;
	try {
		const geometry = await geocodeLocation("Delhi", "India");
		assert.deepEqual(geometry, DEFAULT_GEOMETRY);
	} finally {
		if (prevToken !== undefined) {
			process.env.MAP_TOKEN = prevToken;
		}
	}
});

test("Joi schemas validate expected payloads and reject invalid ones", () => {
	const validListing = listingSchema.validate({
		listing: {
			title: "Cozy 2BHK Flat",
			description: "Near metro station",
			country: "India",
			location: "New Delhi",
			price: 1500,
			category: ["2BHK", "Flat"],
		},
	});
	assert.equal(validListing.error, undefined);

	const invalidListing = listingSchema.validate({
		listing: { title: "Only Title" },
	});
	assert.ok(invalidListing.error);

	const validReview = reviewSchema.validate({
		review: { rating: 5, comment: "Great place!" },
	});
	assert.equal(validReview.error, undefined);

	const invalidReview = reviewSchema.validate({
		review: { rating: 6, comment: "" },
	});
	assert.ok(invalidReview.error);

	const validUser = userSchema.validate({
		fName: "Kashvi",
		lName: "",
		username: "kashvi",
		email: "kashvi@example.com",
		password: "password123",
	});
	assert.equal(validUser.error, undefined);

	const validUpdate = userUpdateSchema.validate({
		fName: "Kashvi",
		username: "kashvi",
		email: "kashvi@example.com",
	});
	assert.equal(validUpdate.error, undefined);
});

test("Review schema uses Date.now function reference instead of static timestamp", () => {
	const createAtPath = Review.schema.path("createAt");
	assert.equal(typeof createAtPath.defaultValue, "function");
});

test("OAuth availability helpers return false when credentials are missing", () => {
	assert.equal(isGoogleAuthEnabled(), false);
	assert.equal(isFacebookAuthEnabled(), false);
});

test("Express app serves pages, redirects cleanly, and handles 404s", async () => {
	const app = createApp({ useMongoStore: false });

	const home = await dispatch(app, "/");
	assert.equal(home.status, 302);
	assert.equal(home.headers.location, "/listings");

	const converter = await dispatch(app, "/area-converter");
	assert.equal(converter.status, 200);
	assert.match(converter.body, /Area Converter/);

	const buyVsRent = await dispatch(app, "/buy-vs-rent");
	assert.equal(buyVsRent.status, 200);
	assert.match(buyVsRent.body, /Buy vs Rent Calculator/);
	assert.match(buyVsRent.body, /\/css\/buy-vs-rent\.css/);
	assert.match(buyVsRent.body, /\/js\/buy-vs-rent\.js/);

	const login = await dispatch(app, "/login");
	assert.equal(login.status, 200);
	assert.match(login.body, /GharSetu/);

	const signup = await dispatch(app, "/signup");
	assert.equal(signup.status, 200);

	const filterbtn = await dispatch(app, "/listings/filterbtn");
	assert.equal(filterbtn.status, 200);

	const emptySearch = await dispatch(app, "/listings/search?q=");
	assert.equal(emptySearch.status, 302);
	assert.equal(emptySearch.headers.location, "/listings");

	const invalidListing = await dispatch(app, "/listings/not-a-valid-id");
	assert.equal(invalidListing.status, 302);
	assert.equal(invalidListing.headers.location, "/listings");

	const unconfiguredGoogle = await dispatch(app, "/auth/google");
	assert.equal(unconfiguredGoogle.status, 302);
	assert.equal(unconfiguredGoogle.headers.location, "/login");

	const unauthProfile = await dispatch(app, "/profile");
	assert.equal(unauthProfile.status, 302);
	assert.equal(unauthProfile.headers.location, "/login");

	const notFound = await dispatch(app, "/does-not-exist");
	assert.equal(notFound.status, 404);
	assert.match(notFound.body, /Page Not Found!/);
});

test("EJS templates render safely even when optional nested fields are missing", async () => {
	const app = createApp({ useMongoStore: false });
	const sampleUser = {
		_id: "507f1f77bcf86cd799439011",
		username: "kashvi",
		fName: "Kashvi",
		lName: "Web",
		email: "kashvi@example.com",
	};
	const sampleListing = {
		_id: "507f1f77bcf86cd799439012",
		title: "Test Villa `Special` <Tag>",
		description: "Spacious home",
		location: "Jaipur",
		country: "India",
		price: 2500,
		category: ["Villa", "3BHK"],
		geometry: { type: "Point", coordinates: [75.7873, 26.9124] },
		owner: sampleUser,
		reviews: [
			{
				_id: "507f1f77bcf86cd799439013",
				rating: 5,
				comment: "Clean!",
				author: sampleUser,
			},
		],
	};

	const renderView = (view, locals) =>
		new Promise((resolve, reject) => {
			app.render(view, { success: [], error: [], currUser: sampleUser, ...locals }, (err, html) => {
				if (err) reject(err);
				else resolve(html);
			});
		});

	const indexHtml = await renderView("listings/index.ejs", { allListing: [sampleListing] });
	assert.match(indexHtml, /Test Villa/);

	const showHtml = await renderView("listings/show.ejs", { listing: sampleListing });
	assert.match(showHtml, /listing-data/);
	assert.match(showHtml, /\\u003cTag>/);

	const newHtml = await renderView("listings/new.ejs", {});
	assert.match(newHtml, /<form/);

	const editHtml = await renderView("listings/edit.ejs", {
		listing: sampleListing,
		originalImage: "/Icon/listing-img-pre.png",
	});
	assert.match(editHtml, /Edit Your Listing/);

	const profileHtml = await renderView("profiles/profile.ejs", {
		allListing: [sampleListing],
		allReview: [],
	});
	assert.match(profileHtml, /@kashvi/);

	const updateHtml = await renderView("users/update.ejs", { user: sampleUser });
	assert.match(updateHtml, /Update User Image/);

	const changeImageHtml = await renderView("users/changeImage.ejs", { user: sampleUser });
	assert.match(changeImageHtml, /Update User Image/);
});
