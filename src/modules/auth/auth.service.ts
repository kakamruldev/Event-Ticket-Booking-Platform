import jwt from "jsonwebtoken";
import bycrypt from "bcrypt";
import { pool } from "../../db";
import config from "../../config/index";

const loginUserDB = async (payload: any) => {
  const { email, password } = payload;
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
    throw new Error("Invalid email");
  }
  const isPasswordMatch = await bycrypt.compare(password, user.password);
  if (!isPasswordMatch) {
    throw new Error("Invalid password");
  }
  // ============ GENERATE TOKEN ===========

  const jwtPayload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
  const accessToken = jwt.sign(jwtPayload, config.ACCESS_TOKEN_SECRECT_KEY, {
    expiresIn: "7d",
  });
  
  delete user.password
  return { accessToken, user};
};

export const authService = {
  loginUserDB,
};
