import { Router } from "express";
import { userController } from "./user.controller";

const router = Router();

router.post("/", userController.CreateUser);

export const userRoute = router;
