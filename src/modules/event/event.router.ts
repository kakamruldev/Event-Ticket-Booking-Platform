import Router from "express"
import { EventController as eventController } from "./event.controller";


const router = Router()

router.post("/",eventController.createEvent)


export const eventRouter = router