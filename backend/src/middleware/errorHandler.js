const config = require('../config');
const { AppError } = require('../utils/AppError');

const notFoundHandler = (req, res) =>
  res.status(404).json({ success: false, message: 'API route not found', errorCode: 'ROUTE_NOT_FOUND' });

// Maps known driver errors to API errors; everything else is a 500 with no internal details.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = 500;
  let message = 'Internal server error';
  let errorCode = 'INTERNAL_ERROR';
  let details;

  if (err instanceof AppError) {
    ({ status, message, errorCode, details } = err);
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON body';
    errorCode = 'INVALID_JSON';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Request body too large';
    errorCode = 'PAYLOAD_TOO_LARGE';
  } else if (err.code === 'ER_DUP_ENTRY') {
    status = 409;
    message = 'A record with the same unique value already exists';
    errorCode = 'DUPLICATE_ENTRY';
  } else if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    status = 409;
    message = 'This record is referenced by other records and cannot be deleted';
    errorCode = 'IN_USE';
  } else if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    status = 422;
    message = 'A referenced record does not exist';
    errorCode = 'INVALID_REFERENCE';
  }

  if (status >= 500) {
    console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, err);
  }

  const body = { success: false, message, errorCode };
  if (details) body.errors = details;
  if (!config.isProduction && status >= 500) body.debug = err.message;
  return res.status(status).json(body);
}

module.exports = { notFoundHandler, errorHandler };
