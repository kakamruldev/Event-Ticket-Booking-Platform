import dotenv from "dotenv";
import path from "node:path";
dotenv.config({
  path: path.join(process.cwd(), ".env"),
});
const config = {
  port: process.env.PORT,
  connection_string: process.env.DATABASE_URL_POOLED as string,
  JWT_SECRET: process.env.JWT_SECRET as string,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN as string,
};

export default config;
