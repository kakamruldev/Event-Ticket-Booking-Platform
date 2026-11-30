import { Request, Response } from "express";

const loginUser = async (req: Request, res: Response) => {

    console.log("hit")
};
export const authController = {
  loginUser,
};
