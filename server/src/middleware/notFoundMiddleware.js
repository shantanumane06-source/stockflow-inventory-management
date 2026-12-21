import { ApiError } from '../utils/respond.js';

export default function notFound(req) {
  throw new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`);
}
