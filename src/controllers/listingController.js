const mongoose = require("mongoose");
const Listing = require("../models/listing");
const ExpressError = require("../utils/ExpressError");
const { geocodeLocation } = require("../utils/geocoding");
const { escapeRegex } = require("../utils/regex");

async function index(_req, res) {
	const allListing = await Listing.find().sort({ _id: -1 });
	return res.render("listings/index.ejs", { allListing });
}

function renderNewForm(_req, res) {
	return res.render("listings/new.ejs");
}

async function createListing(req, res) {
	if (!req.file) {
		throw new ExpressError(400, "Listing image is required.");
	}

	const { location, country } = req.body.listing;
	const geometry = await geocodeLocation(location, country);

	const newListing = new Listing(req.body.listing);
	newListing.owner = req.user._id;
	newListing.image = {
		url: req.file.path,
		filename: req.file.filename,
	};
	newListing.geometry = geometry;

	await newListing.save();
	req.flash("success", "New Listing Created!");
	return res.redirect("/listings");
}

async function showListing(req, res) {
	const { id } = req.params;
	if (!mongoose.isValidObjectId(id)) {
		req.flash("error", "Invalid listing ID.");
		return res.redirect("/listings");
	}

	const listing = await Listing.findById(id)
		.populate({ path: "reviews", populate: { path: "author" } })
		.populate("owner");

	if (!listing) {
		req.flash("error", "Listing you requested does not exist!");
		return res.redirect("/listings");
	}

	return res.render("listings/show.ejs", { listing });
}

async function renderEditForm(req, res) {
	const { id } = req.params;
	if (!mongoose.isValidObjectId(id)) {
		req.flash("error", "Invalid listing ID.");
		return res.redirect("/listings");
	}

	const listing = await Listing.findById(id);
	if (!listing) {
		req.flash("error", "Listing you requested does not exist!");
		return res.redirect("/listings");
	}

	const originalImage = listing.image?.url
		? listing.image.url.replace("/upload", "/upload/w_200,h_150")
		: "/Icon/listing-img-pre.png";

	return res.render("listings/edit.ejs", { listing, originalImage });
}

async function updateListing(req, res) {
	const { id } = req.params;
	const { location, country } = req.body.listing;

	const listing = await Listing.findByIdAndUpdate(id, req.body.listing, {
		new: true,
		runValidators: true,
	});
	if (!listing) {
		req.flash("error", "Listing you requested does not exist!");
		return res.redirect("/listings");
	}

	listing.geometry = await geocodeLocation(location, country);

	if (req.file) {
		listing.image = {
			url: req.file.path,
			filename: req.file.filename,
		};
	}

	await listing.save();
	req.flash("success", "Listing Updated!");
	return res.redirect(`/listings/${id}`);
}

async function destroyListing(req, res) {
	const { id } = req.params;
	await Listing.findByIdAndDelete(id);
	req.flash("error", "Listing Deleted!");
	return res.redirect("/listings");
}

async function filter(req, res) {
	const { id } = req.params;
	const allListing = await Listing.find({ category: { $all: [id] } }).sort({
		_id: -1,
	});

	if (allListing.length > 0) {
		res.locals.success = `Listings filtered by ${id}`;
		return res.render("listings/index.ejs", { allListing });
	}

	req.flash("error", `No listings found for "${id}".`);
	return res.redirect("/listings");
}

function filterbtn(_req, res) {
	return res.render("includes/filterbtn.ejs");
}

async function search(req, res) {
	const rawQuery = typeof req.query.q === "string" ? req.query.q : "";
	const normalized = rawQuery.trim().replace(/\s+/g, " ");

	if (!normalized) {
		req.flash("error", "Please enter a search term.");
		return res.redirect("/listings");
	}

	const pattern = new RegExp(escapeRegex(normalized), "i");
	const textSearches = [
		{ field: "title", label: "Listings searched by Title" },
		{ field: "category", label: "Listings searched by Category" },
		{ field: "country", label: "Listings searched by Country" },
		{ field: "location", label: "Listings searched by Location" },
	];

	for (const { field, label } of textSearches) {
		const results = await Listing.find({ [field]: pattern }).sort({
			_id: -1,
		});
		if (results.length > 0) {
			res.locals.success = label;
			return res.render("listings/index.ejs", { allListing: results });
		}
	}

	const numericValue = Number(normalized);
	if (/^\d+$/.test(normalized) && Number.isFinite(numericValue)) {
		const results = await Listing.find({
			price: { $lte: numericValue },
		}).sort({ price: 1 });

		if (results.length > 0) {
			res.locals.success = `Listings under Rs ${numericValue}`;
			return res.render("listings/index.ejs", { allListing: results });
		}
	}

	req.flash("error", "No matching listings found.");
	return res.redirect("/listings");
}

module.exports = {
	index,
	renderNewForm,
	createListing,
	showListing,
	renderEditForm,
	updateListing,
	destroyListing,
	filter,
	filterbtn,
	search,
};
