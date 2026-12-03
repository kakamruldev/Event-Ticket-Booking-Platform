import Router from "express";
import { EventController as eventController } from "./event.controller";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types";

const router = Router();

router.post("/", auth(USER_ROLE.organizer), eventController.createEvent);
// GET /api/v1/events
router.get("/", eventController.getAllEvents);
// GET /api/v1/events/:id
router.get("/:id", eventController.getSingleEventById);
// PATCH /api/v1/events/:id
router.patch("/:id",auth(USER_ROLE.organizer),  eventController.updateEvent);
// DELETE /api/v1/events/:id
router.delete("/:id",auth(USER_ROLE.organizer),  eventController.deleteEvent);
export const eventRouter = router;
