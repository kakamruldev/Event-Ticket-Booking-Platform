import dotenv from "dotenv";
import path from "node:path";
dotenv.config({
  path: path.join(process.cwd(), ".env"),
});
const config = {
  port: process.env.PORT,
  connection_string: process.env.DATABASE_URL_POOLED as string,
  ACCESS_TOKEN_SECRECT_KEY: process.env.ACCESS_TOKEN_SECRET_KEY as string,
};

export default config;
