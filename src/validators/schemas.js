const Joi = require("joi");

const listingSchema = Joi.object({
	listing: Joi.object({
		title: Joi.string().trim().required(),
		description: Joi.string().trim().required(),
		country: Joi.string().trim().required(),
		location: Joi.string().trim().required(),
		price: Joi.number().min(0).required(),
		image: Joi.string().allow("", null),
		category: Joi.alternatives().try(
			Joi.array().items(Joi.string()),
			Joi.string().allow("")
		),
	}).required(),
});

const reviewSchema = Joi.object({
	review: Joi.object({
		rating: Joi.number().min(1).max(5).required(),
		comment: Joi.string().trim().required(),
	}).required(),
});

const userBaseFields = {
	fName: Joi.string().trim().required(),
	lName: Joi.string().trim().allow("", null),
	username: Joi.string().trim().required(),
	email: Joi.string().trim().email().required(),
};

const userSchema = Joi.object({
	...userBaseFields,
	password: Joi.string().min(8).required(),
});

const userUpdateSchema = Joi.object(userBaseFields);

module.exports = {
	listingSchema,
	reviewSchema,
	userSchema,
	userUpdateSchema,
};
