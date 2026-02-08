const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const contactSchema = Joi.object({
  name: Joi.string().required(),
  phone: Joi.string().required(), // Enhance with regex if needed
  email: Joi.string().email().allow(null, ''),
  fcmToken: Joi.string().allow(null, '')
});

const reportSchema = Joi.object({
  lat: Joi.number().required(),
  lng: Joi.number().required(),
  severity: Joi.string().valid('low', 'medium', 'high').required(),
  description: Joi.string().required(),
});

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({ msg: error.details[0].message });
  }
  next();
};

module.exports = {
  validate,
  registerSchema,
  loginSchema,
  contactSchema,
  reportSchema,
};
