import { NextFunction, Request, Response } from "express";
import sendResponse from "../utils/sendResponse";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config";
import { pool } from "../db";
import { Role } from "../types";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = req.headers.authorization;
      if (!token) {
        sendResponse(res, {
          statusCode: 401,
          success: false,
          message: "unauthorized access!",
        });
      }
      const decode = jwt.verify(
        token as string,
        config.ACCESS_TOKEN_SECRECT_KEY,
      ) as JwtPayload;
      const user = await pool.query(
        `
    SELECT * FROM users 
    WHERE email=$1
    `,
        [decode.email],
      );
      console.log(user.rows[0]);

      if (user.rowCount === 0) {
        sendResponse(res, {
          statusCode: 404,
          success: false,
          message: "user not found!",
        });
      }

      if (roles.length && !roles.includes(user.rows[0].role)) {
        sendResponse(res, {
          statusCode: 401,
          success: false,
          message: "Unauthorized access!",
        });
      }
      req.user = decode

      next();
    } catch (error) {
      next(error);
    }
  };
};
export default auth;
