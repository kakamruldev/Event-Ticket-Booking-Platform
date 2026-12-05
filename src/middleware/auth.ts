import { NextFunction, Request, Response } from "express";
import sendResponse from "../utils/sendResponse";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config";
import { pool } from "../db";
import { Role } from "../types";
import user from "./express";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = req.headers.authorization;
      if (!token) {
        return sendResponse(res, {
          statusCode: 401,
          success: false,
          message: "unauthorized access!",
        });
      }
      const decode = jwt.verify(
        token as string,
        config.JWT_SECRET,
      ) as JwtPayload;
      console.log(decode)
      const result = await pool.query(
        `
    SELECT * FROM users 
    WHERE email=$1
    `,
        [decode.email],
      );
      //console.log(result.rows[0]);

      if (result.rowCount === 0) {
        return sendResponse(res, {
          statusCode: 404,
          success: false,
          message: "user not found!",
        });
      }
      const authenticationUser = result.rows[0];
      //console.log("user role:", authenticationUser.role);

      if (roles.length > 0 && !roles.includes(authenticationUser.role)) {
        return sendResponse(res, {
          statusCode: 403,
          success: false,
          message: "Forbidden! Only organizers can create events.",
        });
      }
      req.user = authenticationUser;

      next();
    } catch (error) {
      next(error);
    }
  };
};
export default auth;
