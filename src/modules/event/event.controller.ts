import { Request, Response } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/sendResponse";
import { pool } from "../../db";

const createEvent = async (req: Request, res: Response) => {
  const result = await eventService.createEventIntoDB(req.body,req.user!.id);
  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Event created successfully",
    data: result,
  });
};

const getAllEvents = async (req: Request, res: Response) => {
  try {
    const result = await eventService.getAllEventIntoDB(req.body);
    sendResponse(res, {
      success: true,
      statusCode: 200,
      message: "Events retrieved successfully",
      data: result.rows,
    });
  } catch (error: any) {
    sendResponse(res, {
      success: false,
      statusCode: 500,
      message: "Events not found!",
      error: error?.message,
    });
  }
};

const getSingleEventById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await eventService.getSingleEventIntoDB(id as string);
    sendResponse(res, {
      success: true,
      statusCode: 200,
      message: "Events retrieved successfully",
      data: result.rows,
    });
  } catch (error: any) {
    if (error.message === "invalid id") {
      sendResponse(res, {
        success: false,
        statusCode: 400,
        message: "invalid id",
        error: error?.message,
      });
    }
    if (error.message === "event not found") {
      sendResponse(res, {
        success: false,
        statusCode: 404,
        message: "event not found",
        error: error?.message,
      });
    }
  }
};
const updateEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await eventService.updateEventIntoDB(req.body, id as string);
    sendResponse(res, {
      success: true,
      statusCode: 200,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error) {
    sendResponse(res, {
      success: false,
      statusCode: 404,
      message: "validation failure",
      error: error,
    });
  }
};

const deleteEvent = async(req:Request,res:Response)=>{
  try {
    const {id}= req.params
    await eventService.deleteEventFromDB(id as  string)
    sendResponse(res, {
      success: true,
      statusCode: 200,
      message: "Event deleted successfully",
      data: null
    });
  } catch (error) {
    sendResponse(res, {
      success: false,
      statusCode: 404,
      message: "event not found",
      error: error,
    });
  }
}

export const EventController = {
  createEvent,
  getAllEvents,
  getSingleEventById,
  updateEvent,
  deleteEvent
};
