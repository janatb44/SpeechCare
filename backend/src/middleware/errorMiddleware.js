function errorMiddleware(
  error,
  request,
  response,
  next
) {
  console.error(error);

  const statusCode =
    error.statusCode ||
    error.status ||
    500;

  response.status(statusCode).json({
    message:
      error.message ||
      "Internal server error.",
  });
}

module.exports =
  errorMiddleware;