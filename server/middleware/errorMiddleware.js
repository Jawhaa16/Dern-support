function notFound(req, res) {
  res.status(404).json({ success: false, message: 'API route not found' });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = error.status || (error.code && error.code.startsWith('SQLITE') ? 409 : 500);
  console.error(error);
  res.status(status).json({
    success: false,
    message: status === 500 ? 'An internal server error occurred' : error.message,
  });
}

module.exports = { notFound, errorHandler };
