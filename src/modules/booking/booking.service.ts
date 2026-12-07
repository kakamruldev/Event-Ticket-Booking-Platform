import { pool } from "../../db";
import { IBooking } from "./booking.interface";

const bookEventTicketsIntoDB = async (payload: IBooking, userId: number) => {
  const { event_id, tickets_booked } = payload;

  if (!Number.isInteger(event_id) || event_id <= 0) {
    throw Object.assign(new Error("Invalid event ID"), {
      statusCode: 400,
    });
  }

  if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
    throw Object.assign(new Error("Invalid ticket count"), {
      statusCode: 400,
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

  const result = await client.query(
    `
      SELECT *
      FROM events
      WHERE id = $1
      FOR UPDATE
    `,
    [event_id],
  );

  const eventDetail = result.rows[0];

  if (!eventDetail) {
    throw Object.assign(new Error("Event Not Found"), {
      statusCode: 404,
    });
  }

  if (Number(eventDetail.organizer_id) === Number(userId)) {
    throw Object.assign(new Error("Organizers cannot book their own events"), {
      statusCode: 403,
    });
  }

  if (new Date(eventDetail.date).getTime() <= Date.now()) {
    throw Object.assign(new Error("Event already passed"), {
      statusCode: 400,
    });
  }

  if (eventDetail.available_seats < tickets_booked) {
    throw Object.assign(new Error("Insufficient Seats"), {
      statusCode: 400,
    });
  }

  const totalPrice = Number(eventDetail.price) * tickets_booked;

  await client.query(
    `
      UPDATE events
      SET
        available_seats = available_seats - $1,
        updated_at = NOW()
      WHERE id = $2
    `,
    [tickets_booked, event_id],
  );

  const bookingResult = await client.query(
    `
      INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `,
    [event_id, userId, tickets_booked, totalPrice, "confirmed"],
  );

  await client.query("COMMIT");
  return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
const getUserBookingsIntoDB = async (userId: number) => {
  const result = await pool.query(
    `
      SELECT
        bookings.id,
        json_build_object(
          'id', events.id,
          'title', events.title,
          'date', events.date,
          'location', events.location
        ) AS event,
        bookings.tickets_booked,
        bookings.total_price,
        bookings.status,
        bookings.created_at
      FROM bookings
      JOIN events
        ON bookings.event_id = events.id
      WHERE bookings.attendee_id = $1
      ORDER BY bookings.created_at DESC
    `,
    [userId],
  );
  return result.rows;
};

const cancelBookingIntoDB = async (bookingId: string, userId: number) => {
  const id = Number(bookingId);

  if (!Number.isInteger(id) || id <= 0) {
    throw Object.assign(new Error("Invalid booking ID"), {
      statusCode: 400,
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

  const bookingResult = await client.query(
    `
      SELECT
        bookings.id,
        bookings.event_id,
        bookings.attendee_id,
        bookings.tickets_booked,
        bookings.total_price,
        bookings.status,
        bookings.created_at,
        bookings.updated_at,
        events.date AS event_date
      FROM bookings
      JOIN events
        ON bookings.event_id = events.id
      WHERE bookings.id = $1
      FOR UPDATE OF bookings, events
    `,
    [id],
  );

  const booking = bookingResult.rows[0];

  if (!booking) {
    throw Object.assign(new Error("Booking not found"), {
      statusCode: 404,
    });
  }
  if (Number(booking.attendee_id) !== Number(userId)) {
    throw Object.assign(
      new Error("You are not authorized to cancel this booking"),
      { statusCode: 403 },
    );
  }

  if (booking.status === "cancelled") {
    throw Object.assign(new Error("Booking is already cancelled"), {
      statusCode: 409,
    });
  }

  if (new Date(booking.event_date).getTime() <= Date.now()) {
    throw Object.assign(
      new Error("Cannot cancel booking after the event has started"),
      { statusCode: 400 },
    );
  }

  const updatedBookingResult = await client.query(
    `
      UPDATE bookings
      SET
        status = 'cancelled',
        updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `,
    [id],
  );

  await client.query(
    `
      UPDATE events
      SET
        available_seats = available_seats + $1,
        updated_at = NOW()
      WHERE id = $2
    `,
    [booking.tickets_booked, booking.event_id],
  );

  await client.query("COMMIT");
  return updatedBookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookService = {
  bookEventTicketsIntoDB,
  getUserBookingsIntoDB,
  cancelBookingIntoDB,
};
