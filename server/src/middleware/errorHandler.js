function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const statusCode = error.name === 'ValidationError' || error.name === 'CastError'
    ? 400
    : error.code === 11000
      ? 409
      : Number.isInteger(error.statusCode) && error.statusCode >= 400 && error.statusCode < 600
        ? error.statusCode
        : Number.isInteger(error.status) && error.status >= 400 && error.status < 600
          ? error.status
          : 500;

  const message =
    statusCode >= 500
      ? 'Internal Server Error'
      : statusCode === 409
        ? 'A record with the same value already exists.'
        : error.message || 'Request failed';

  return res.status(statusCode).json({ error: message });
}

module.exports = errorHandler;
