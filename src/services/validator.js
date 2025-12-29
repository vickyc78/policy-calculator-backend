const Joi = require('joi');

function completedAge(dob) {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

const schema = Joi.object({
  type: Joi.string().valid('Term', 'ULIP', 'Endowment').required(),
  dob: Joi.date().less('now').required(),
  premiumAmount: Joi.number().positive().required(),
  sumAssured: Joi.number().positive().required(),
  termYears: Joi.number().integer().min(5).max(40).required(),
  premiumFrequency: Joi.string().valid('Monthly', 'Yearly').required(),
  riders: Joi.array().items(Joi.object({
    code: Joi.string().required(),
    name: Joi.string().required(),
    rate: Joi.number().min(0).max(1).required()
  })).default([]),
  name: Joi.string().min(2).required(),
  mobile: Joi.string().pattern(/^[0-9]{10}$/).required()
}).custom((value, helpers) => {
  const age = completedAge(value.dob);
  if (age < 18 || age > 65) return helpers.error('any.invalid', { message: 'Age must be 18-65' });

  // Premium vs SumAssured rule (example)
  if (value.premiumAmount * value.termYears > value.sumAssured * 0.5)
    return helpers.error('any.invalid', { message: 'Premium total exceeds allowed cap for sum assured' });

  // Rider compatibility: sample rule
  if (value.riders.some(r => r.code === 'ACC') && value.type === 'ULIP')
    return helpers.error('any.invalid', { message: 'Accidental rider not allowed with ULIP in this demo' });

  return value;
});

function validatePolicyInput(data) {
  return schema.validate(data);
}

module.exports = { validatePolicyInput, completedAge };
