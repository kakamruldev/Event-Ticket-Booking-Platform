import { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";

export const notFoundMiddleware = (req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

export const errorMiddleware = (
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  console.error(error);
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};
