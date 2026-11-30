import express, { Application, Request, Response } from "express";
import { userRoute } from "./modules/user.router";
import { json } from "node:stream/consumers";

const app: Application = express();
app.use(express.json())
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    status: true,
    message: "get message Successful!",
  });
  console.log("get successfully!");
});

app.use("/api/v1/users",userRoute)
export default app;
