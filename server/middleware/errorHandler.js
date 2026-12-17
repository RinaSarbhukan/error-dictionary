// 404: no route matched the request
const notFound = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// ONE place that turns every error into the same JSON shape
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let status = err.status || err.statusCode || 500;
  let message = err.message || "Something went wrong";
  let errors;

  if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON in request body";
  } else if (err.name === "ValidationError" && err.errors) {
    status = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  } else if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "value";
    status = 409;
    message = `${field} already exists`;
  } else if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    status = 401;
    message = "Invalid or expired token";
  }

  if (status >= 500) {
    console.error(err);
    if (process.env.NODE_ENV === "production") {
      message = "Something went wrong on the server";
    }
  }

  res.status(status).json(errors ? { message, errors } : { message });
};

module.exports = { notFound, errorHandler };