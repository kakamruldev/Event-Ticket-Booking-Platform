import express, { Application, Request, Response } from "express";

const app: Application = express();
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    status: true,
    message: "get message Successful!",
  });
  console.log("get successfully!");
});
export default app;
