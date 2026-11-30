class AppError extends Error {
  constructor(status, message, errorCode = 'ERROR', details) {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
    this.details = details;
  }
}
const badRequest = (m, c = 'BAD_REQUEST', d) => new AppError(400, m, c, d);
const unauthorized = (m = 'Authentication required', c = 'UNAUTHORIZED') => new AppError(401, m, c);
const forbidden = (m = 'You do not have permission to perform this action', c = 'FORBIDDEN') =>
  new AppError(403, m, c);
const notFound = (m = 'Resource not found', c = 'NOT_FOUND') => new AppError(404, m, c);
const conflict = (m, c = 'CONFLICT') => new AppError(409, m, c);
const unprocessable = (m, c = 'UNPROCESSABLE', d) => new AppError(422, m, c, d);

module.exports = { AppError, badRequest, unauthorized, forbidden, notFound, conflict, unprocessable };
