import {Router } from "express";
import { userController } from "./user.controller";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types";

const router = Router();


// POST /api/v1/auth/signup
router.post("/signup", userController.CreateUser);
//router.get("/", userController.getAllUsers);
export const userRoute = router;
