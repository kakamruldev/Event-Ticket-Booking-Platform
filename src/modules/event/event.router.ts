import Router from "express";
import { EventController as eventController } from "./event.controller";

const router = Router();

router.post("/", eventController.createEvent);
// GET /api/v1/events
router.get("/", eventController.getAllEvents);
// GET /api/v1/events/:id
router.get("/:id", eventController.getSingleEventById);
// PATCH /api/v1/events/:id
router.patch("/:id", eventController.updateEvent);
// DELETE /api/v1/events/:id
router.delete("/:id",eventController.deleteEvent)
export const eventRouter = router;
