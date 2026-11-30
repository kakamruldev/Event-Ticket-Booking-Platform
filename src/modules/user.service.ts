import bycrypt from "bcrypt";
import { pool } from "../db";
import { IUser } from "./user.interface";
const createUserIntoDB = async (payload: IUser) => {
  const {  name, email, password, role } = payload;
  const hash = await bycrypt.hash(password, 10);
  console.log(hash);
  const result = await pool.query(
    `
        INSERT INTO users(name,email,password,role)
        VALUES ($1,$2,$3,COALESCE($4,'attendee'))
        RETURNING id, name, email,role, created_at,updated_at
        `,
    [name, email, hash, role,],
  );
  return result.rows[0];
};

export const userService = { createUserIntoDB };
