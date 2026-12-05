import bycrypt from "bcrypt";
import { pool } from "../../db";
import { IUser } from "./user.interface";
const createUserIntoDB = async (payload: IUser) => {
  const { name, email, password, role } = payload;

  if (!name || !email || !password) {
    throw new Error("Name, email and password are required!");
  }
  if (!email.includes("@gmail.com")) {
    throw new Error("Invalid email format!");
  }
  if (password.length < 6) {
    throw new Error("Password must be at least 6 characters!");
  }
  const existing_User = await pool.query(
    `
    SELECT * FROM users WHERE email = $1
    `,
    [email],
  );
  // console.log(existing_User.rows)
  // console.log(existing_User.rows[0].role)
  if (existing_User.rows.length > 0) {
    throw new Error("email already registered!");
  }
  const hash = await bycrypt.hash(password, 10);
  console.log(hash);
  const result = await pool.query(
    `
        INSERT INTO users(name,email,password,role)
        VALUES ($1,$2,$3,COALESCE($4,'attendee'))
        RETURNING id, name, email,role, created_at,updated_at
        `,
    [name, email, hash, role],
  );
  return result.rows[0];
};
const getAllUsersFromDB = async (payload: any) => {
  const result = pool.query(`
    SELECT * 
    FROM users
    `);
  return (await result).rows;
};

export const userService = { createUserIntoDB, getAllUsersFromDB };
