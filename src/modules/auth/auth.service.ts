import jwt from "jsonwebtoken";
import bycrypt from "bcrypt";
import { pool } from "../../db";
import config from "../../config/index";
import AppError from "../../utils/AppError";

const loginUserDB = async (payload: { email?: unknown; password?: unknown }) => {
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
  console.log(user);
  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }
  const isPasswordMatch = await bycrypt.compare(password, user.password);
  if (!isPasswordMatch) {
    throw new AppError("Invalid email or password", 401);
  }
  // ============ GENERATE TOKEN ===========

  const jwtPayload = {
    id: user.id,
    role: user.role,
  };
  const accessToken = jwt.sign(jwtPayload, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });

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
