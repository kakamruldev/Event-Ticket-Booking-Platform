import { NextFunction, Request, Response, Router } from "express";
import { userController } from "./user.controller";

const router = Router();


const auth = (req:Request,res:Response,next:NextFunction)=>{
    console.log("this is")
    next()
}

// =====================
// POST
// =====================
// /api/v1/auth/signup
// =====================
router.post("/signup", userController.CreateUser);

export const userRoute = router;
