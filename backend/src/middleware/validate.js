const { unprocessable } = require('../utils/AppError');

// Validates `data` against a Joi schema. Unknown keys are stripped (mass-assignment protection),
// failures raise a 422 with per-field messages.
function validate(schema, data) {
  const { value, error } = schema.validate(data ?? {}, {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
  });
  if (error) {
    const details = error.details.map((d) => ({
      field: d.path.join('.'),
      message: d.message.replace(/"/g, ''),
    }));
    throw unprocessable('Validation failed', 'VALIDATION_ERROR', details);
  }
  return value;
}

module.exports = { validate };
