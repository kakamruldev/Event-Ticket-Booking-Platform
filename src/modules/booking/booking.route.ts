import Route, { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types";
const router = Router();
// POST /api/v1/bookings
router.post("/",auth(USER_ROLE.attendee,USER_ROLE.organizer), bookingController.bookEventTickets);
//router.get('/')
export const bookingRouter = router;
