import { Request, Response } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/sendResponse";

const createEvent = async (req: Request, res: Response) => {
  try {
    const result = await eventService.createEventIntoDB(req.body, req.user!.id);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: error.statusCode ?? 500,
      success: false,
      message:
        error.statusCode === 400 ? error.message : "Internal server error",
    });
  }
};


const getAllEvents = async (req: Request, res: Response) => {
  try {
    const result = await eventService.getAllEventIntoDB({
      search: req.query.search as string,
    });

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
      message: "Internal server error",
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
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    const statusCode = error.statusCode ?? 500;

    sendResponse(res, {
      success: false,
      statusCode,
      message: statusCode === 500 ? "Internal server error" : error.message,
    });
  }
};

const updateEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await eventService.updateEventIntoDB(
      req.body,
      id as string,
      req.user!.id,
    );
    sendResponse(res, {
      success: true,
      statusCode: 200,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error: any) {
    const statusCode = error.statusCode ?? 500;
    sendResponse(res, {
      success: false,
      statusCode,
      message: statusCode === 500 ? "Internal server error" : error.message,
    });
  }
};

const deleteEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await eventService.deleteEventFromDB(id as string, req.user!.id);
    sendResponse(res, {
      success: true,
      statusCode: 200,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error: any) {
    const statusCode = error.statusCode ?? 500;
    sendResponse(res, {
      success: false,
      statusCode,
      message: statusCode === 500 ? "Internal server error" : error.message,
    });
  }
};

export const EventController = {
  createEvent,
  getAllEvents,
  getSingleEventById,
  updateEvent,
  deleteEvent,
};
