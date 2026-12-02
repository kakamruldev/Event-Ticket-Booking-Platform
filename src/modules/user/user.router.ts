import { NextFunction, Request, Response, Router } from "express";
import { userController } from "./user.controller";
import auth from "../../middleware/auth.ts";

const router = Router();



// =====================
// POST
// =====================
// /api/v1/auth/signup
// =====================
router.post("/signup", userController.CreateUser);
router.get("/", auth, userController.getAllUsers);
export const userRoute = router;
