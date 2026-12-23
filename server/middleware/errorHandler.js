// Express knows this is an error handler because it has four arguments
export default function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let status = err.statusCode || err.status || 500;
  let message = err.message;
  let errors = err.errors;

  if (err.name === 'ValidationError') {
    status = 422;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid ${err.path}`;
  } else if (err.name === 'VersionError') {
    status = 409;
    message = 'This record was changed by someone else. Reload and try again.';
  } else if (err.code === 11000) {
    status = 409;
    message = `${Object.keys(err.keyValue || {})[0] || 'Value'} already exists`;
    errors = undefined;
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Invalid or expired session. Please log in again.';
  }

  if (status >= 500) {
    console.error(err); // details stay in the server log
    message = 'Something went wrong';
    errors = undefined;
  }

  res.status(status).json({ success: false, message, ...(errors && { errors }) });
}