/**
 * Centralized Express error handler returning clean JSON messages.
 */
function errorHandler(err, req, res, _next) {
  console.error('API Error:', err.message);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const firstError = Object.values(err.errors)[0];
    return res.status(400).json({ message: firstError?.message || 'Validation failed.' });
  }

  // MongoDB duplicate key error (e.g., email or username already taken)
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      message: `That ${field} is already registered. Please choose another.`,
    });
  }

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource ID.' });
  }

  // Payload too large (oversized image upload)
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Image payload is too large. Please upload a smaller image (under 4MB).' });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    message: statusCode === 500 ? 'Something went wrong on the server.' : err.message,
  });
}

/**
 * Check that an image URL or base64 data URI uses a safe scheme.
 */
function isValidImageString(value) {
  if (!value) return true;
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed === '') return true;

  if (/^https?:\/\/.+/i.test(trimmed)) return true;
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(trimmed)) {
    return trimmed.length <= 5_500_000; // ~4MB raw image limit
  }
  return false;
}

module.exports = { errorHandler, isValidImageString };
