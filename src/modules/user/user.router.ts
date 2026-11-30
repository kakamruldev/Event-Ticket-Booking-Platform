import { Router } from "express";
import { userController } from "./user.controller";

const router = Router();

// =====================
// POST
// =====================
// /api/v1/auth/signup
// =====================
router.post("/signup", userController.CreateUser);

export const userRoute = router;
