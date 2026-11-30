import { Request, Response } from "express";
import { userService } from "./user.service";
import sendResponse from "../../utils/sendResponse";

const CreateUser = async (req: Request, res: Response) => {
  try {
    const result = await userService.createUserIntoDB(req.body);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error: any) {
    if (error.message === "email already registered!") {
      return sendResponse(res, {
        statusCode: 409,
        success: false,
        message: "email already registered!",
        error: error.message,
      });
    }
    return sendResponse(res, {
      statusCode: 400,
      success: false,
      message: "validation failure",
      error: error.message,
    });
  }
};

export const userController = {
  CreateUser,
};
