import { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { bookService } from "./booking.service";

const bookEventTickets = async (req: Request, res: Response) => {
  try {
    const result = await bookService.bookEventTicketsIntoDB(
      req.body,
      req.user!.id,
    );

    sendResponse(res, {
      success: true,
      statusCode: 201,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      success: false,
      statusCode: error.statusCode || 500,
      message: error.message,
    });
  }
};
const getUserBookings = async (req: Request, res: Response) => {
  try {
    const result = await bookService.getUserBookingsIntoDB(req.user!.id);

    sendResponse(res, {
      success: true,
      statusCode: 200,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    sendResponse(res, {
      success: false,
      statusCode: error.statusCode || 500,
      message: error.message || "Something went wrong",
      data: null,
    });
  }
};
const cancelBooking = async (req: Request, res: Response) => {
  
  try {
    const result = await bookService.cancelBookingIntoDB(
      req.params.id as string,
      req.user!.id
    );

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error: unknown) {
    const err = error as Error & { statusCode?: number };

    return sendResponse(res, {
      success: false,
      statusCode: err.statusCode || 500,
      message: err.message || "Something went wrong",
      data: null,
    });
  }
}
export const bookingController = {
  bookEventTickets,
  getUserBookings,
  cancelBooking
};
