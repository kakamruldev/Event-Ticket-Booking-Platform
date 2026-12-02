import {Router } from "express";
import { userController } from "./user.controller";
import auth from "../../middleware/auth.ts";
import { USER_ROLE } from "../../types/index.ts";

const router = Router();

// =====================
// POST
// =====================
// /api/v1/auth/signup
// =====================
router.post("/signup", userController.CreateUser);
router.get("/", auth(USER_ROLE.attendee, USER_ROLE.organizer), userController.getAllUsers);
export const userRoute = router;
