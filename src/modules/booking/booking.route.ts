import Route, { Router } from "express";
import { bookingController } from "./booking.controller";
const router = Router();

router.post("/", bookingController.bookEventTickets);
//router.get('/')
export const bookingRouter = router;
