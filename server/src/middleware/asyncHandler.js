const sendError = (res, message, statusCode = 500) => {
  res.status(statusCode).json({
    success: false,
    error: { message, statusCode },
  });
};

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export { sendError, asyncHandler };
export default asyncHandler;
