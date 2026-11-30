import Route from 'express';
import { authController } from './auth.controller';


const route = Route()


route.post("/login",authController.loginUser)

export  const authRoute = route