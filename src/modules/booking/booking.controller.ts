import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { bookService } from "./booking.service";

const bookEventTickets = async (req: Request, res: Response) => {
  try {
    
    const result = await bookService.bookEventTicketsIntoDB(req.body);

    sendResponse(res, {
      success: true,
      statusCode: 201,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      success: false,
      statusCode: 400,
      message: error.message,
    });
  }
};

export const bookingController = {
  bookEventTickets,
};
