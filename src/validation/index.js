const Joi = require('joi');

function isValidIsraeliID(id) {
  if (!id) return false;
  id = id.toString().trim();
  if (!/^[0-9]{5,9}$/.test(id)) return false;
  while (id.length < 9) id = '0' + id;
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    const val = Number(id[i]) * ((i % 2) + 1);
    sum += val > 9 ? val - 9 : val;
  }
  return sum % 10 === 0;
}

const registerSchema = Joi.object({
  idNumber: Joi.string().required().custom((v, helpers) => {
    if (!isValidIsraeliID(v)) return helpers.error('any.invalid');
    return v;
  }).messages({ 'any.invalid': 'Invalid Israeli ID' }),
  fullName: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  confirmPassword: Joi.any().valid(Joi.ref('password')).required().messages({ 'any.only': 'Passwords do not match' })
});

const loginSchema = Joi.object({
  idNumber: Joi.string().required().custom((v, helpers) => {
    if (!isValidIsraeliID(v)) return helpers.error('any.invalid');
    return v;
  }).messages({ 'any.invalid': 'Invalid Israeli ID' }),
  password: Joi.string().required()
});

const customerSchema = Joi.object({
  fullName: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().allow('', null),
  birthdate: Joi.date().iso().allow(null)
});

module.exports = { isValidIsraeliID, registerSchema, loginSchema, customerSchema };
