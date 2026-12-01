import jwt, { JwtPayload } from "jsonwebtoken";
import { NextFunction, Request, Response } from "express";
import config from "../config/index";
import { pool } from "../db";
import { Role } from "../types";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // console.log("This is protected Route!")
      //console.log(req.headers.authorization);
      console.log(roles);
      const token = req.headers.authorization;
      if (!token) {
        return res.status(401).json({
          success: false,
          message: "Unauthrized Access!",
        });
      }

      const decode = jwt.verify(
        token as string,
        config.ACCESS_TOKEN_SECRECT_KEY,
      ) as JwtPayload;
      console.log(decode);
      const user = await pool.query(
        `
        SELECT * FROM users WHERE email = $1
        `,
        [decode.email],
      );
      console.log(user.rows[0]);
      if (user.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "User not found!",
        });
      }
      if (user.rows[0].is_active === 0) {
        return res.status(403).json({
          success: false,
          message: "Forbidden!",
        });
      }

      if (roles.length && !roles.includes(user.rows[0].role)) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized Acceess!",
        });
      }

      req.user = decode;
      console.log(req);
      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;