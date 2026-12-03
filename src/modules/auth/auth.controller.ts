import { Request, Response } from "express";
import { authService } from "./auth.service";
import sendResponse from "../../utils/sendResponse";

const loginUser = async (req: Request, res: Response) => {
  try {
    const result = await authService.loginUserDB(req.body);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error:any) {
    const statusCode = error.statusCode || 400;
    sendResponse(res, {
      statusCode,
      success: false,
      message: error.message || "Validation Error",
    });
  }
};
export const authController = {
  loginUser,
};
