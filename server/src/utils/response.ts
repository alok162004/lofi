import { Response } from "express";

export const sendSuccess = (
  res: Response,
  data: unknown,
  message = "Success",
  statusCode = 200
) => {
  return res.status(statusCode).json({ success: true, message, data });
};

export const sendError = (
  res: Response,
  message = "Internal Server Error",
  statusCode = 500,
  errors?: unknown
) => {
  return res.status(statusCode).json({ success: false, message, errors });
};

export const sendCreated = (res: Response, data: unknown, message = "Created") => {
  return sendSuccess(res, data, message, 201);
};

export const sendNotFound = (res: Response, message = "Not found") => {
  return sendError(res, message, 404);
};

export const sendUnauthorized = (res: Response, message = "Unauthorized") => {
  return sendError(res, message, 401);
};

export const sendForbidden = (res: Response, message = "Forbidden") => {
  return sendError(res, message, 403);
};

export const sendBadRequest = (res: Response, message = "Bad request", errors?: unknown) => {
  return sendError(res, message, 400, errors);
};
