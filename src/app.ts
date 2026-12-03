import express, { Application, Request, Response } from "express";
import { userRoute } from "./modules/user/user.router";
import { authRoute } from "./modules/auth/auth.route";
import { eventRouter } from "./modules/event/event.router";
import { bookingRouter } from "./modules/booking/booking.route";

const app: Application = express();
app.use(express.json());
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    status: true,
    message: "get message Successful!",
  });
  console.log("get successfully!");
});

app.use("/api/v1/auth", userRoute);
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings",bookingRouter)

export default app;
