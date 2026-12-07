import jwt from "jsonwebtoken";
import bycrypt from "bcrypt";
import { pool } from "../../db";
import config from "../../config/index";
import AppError from "../../utils/AppError";
import { IAuth } from "./auth.interface";

const loginUserDB = async (payload: IAuth) => {
  const { email, password } = payload;

  if (typeof email !== "string" || typeof password !== "string") {
    throw new AppError("Validation Error", 400);
  }

  const result = await pool.query(
    `
        SELECT *
        FROM users
        WHERE email= $1
        `,
    [email],
  );

  const user = result.rows[0];
  // console.log(user.password);
  if (!user) {
    throw new AppError("invalid email or password", 401);
  }
  const isPasswordMatch = await bycrypt.compare(password, user.password);
  if (!isPasswordMatch) {
    throw new AppError("invalid email or password", 401);
  }
  // ============ GENERATE TOKEN ===========

  const jwtPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
  console.log(jwtPayload);

  const accessToken = jwt.sign(jwtPayload, config.JWT_SECRET, {
     expiresIn: "7d",
   // expiresIn: config.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
  console.log(accessToken);
  const publicUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return { token: accessToken, user: publicUser };
};

export const authService = {
  loginUserDB,
};
