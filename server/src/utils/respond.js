export const sendSuccess = (res, data, message = 'OK', status = 200) =>
  res.status(status).json({ success: true, message, data });

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
