class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    // keep the stack trace clean — points to where the error was created
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
