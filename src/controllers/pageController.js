function redirectHome(_req, res) {
	return res.redirect("/listings");
}

function renderAreaConverter(_req, res) {
	return res.render("area-converter");
}

function renderBuyVsRent(_req, res) {
	return res.render("buy-vs-rent");
}

module.exports = {
	redirectHome,
	renderAreaConverter,
	renderBuyVsRent,
};
