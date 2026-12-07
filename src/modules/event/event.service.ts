import { pool } from "../../db";
import { IEvent, IUpdateEvents } from "./event.interface";

const eventError = (message: string, statusCode: number) =>
  Object.assign(new Error(message), { statusCode });

const createEventIntoDB = async (payload: IEvent, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    total_seats == null ||
    price == null
  ) {
    throw eventError("All event fields are required!", 400);
  }

  if (!Number.isInteger(total_seats) || total_seats <= 0) {
    throw eventError("Total seats must be a positive integer!", 400);
  }

  if (price < 0) {
    throw eventError("Price cannot be negative!", 400);
  }

  const result = await pool.query(
    `
    INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *
  `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      organizerId,
    ],
  );

  return result.rows[0];
};


const getAllEventIntoDB = async (payload: { search?: string }) => {
  const { search } = payload;

  let query = `
    SELECT *
    FROM events
  `;

  const values: string[] = [];

 
  if (search && search.trim()) {
    query += `
      WHERE
        title ILIKE $1
        OR description ILIKE $1
    `;

    values.push(`%${search.trim()}%`);
  }


  query += `
    ORDER BY created_at DESC
  `;

  const result = await pool.query(query, values);

  return result;
};


const getSingleEventIntoDB = async (id: string) => {
  // Validate event ID
  if (!/^[1-9]\d*$/.test(id)) {
    throw eventError("Invalid event ID", 400);
  }

  const result = await pool.query(
    `
      SELECT
        events.id,
        events.title,
        events.description,
        events.category,
        events.date,
        events.location,
        events.total_seats,
        events.available_seats,
        events.price,
        events.organizer_id,
        users.id AS organizer_user_id,
        users.name AS organizer_name,
        users.email AS organizer_email,
        events.created_at,
        events.updated_at
      FROM events
      INNER JOIN users
        ON events.organizer_id = users.id
      WHERE events.id = $1
    `,
    [id],
  );

  if (result.rows.length === 0) {
    throw eventError("Event not found", 404);
  }

  const event = result.rows[0];

  return {
    id: event.id,
    title: event.title,
    description: event.description,
    category: event.category,
    date: event.date,
    location: event.location,
    total_seats: event.total_seats,
    available_seats: event.available_seats,
    price: event.price,
    organizer_id: event.organizer_id,
    organizer: {
      id: event.organizer_user_id,
      name: event.organizer_name,
      email: event.organizer_email,
    },
    created_at: event.created_at,
    updated_at: event.updated_at,
  };
};


const updateEventIntoDB = async (
  payload: IUpdateEvents,
  id: string,
  organizerId: number,
) => {
  if (!/^[1-9]\d*$/.test(id)) {
    throw eventError("Invalid event ID", 400);
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

  // Check whether the event exists
  const eventResult = await client.query(
    `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
    [id],
  );

  if (eventResult.rows.length === 0) {
    throw eventError("Event not found", 404);
  }

  const event = eventResult.rows[0];

  // Check event ownership
  if (Number(event.organizer_id) !== organizerId) {
    throw eventError("You are not authorized to update this event", 403);
  }

  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload;

  if (Object.keys(payload).length === 0) {
    throw eventError("At least one field is required", 400);
  }

  let availableSeats: number | undefined;

  if (total_seats !== undefined) {
    if (!Number.isInteger(total_seats) || total_seats <= 0) {
      throw eventError("Total seats must be a positive integer", 400);
    }

    const soldResult = await client.query(
      `
        SELECT COALESCE(SUM(tickets_booked), 0) AS sold
        FROM bookings
        WHERE event_id = $1 AND status = 'confirmed'
      `,
      [id],
    );

    const sold = Number(soldResult.rows[0].sold);

    if (total_seats < sold) {
      throw eventError(
        "Total seats cannot be lower than tickets already sold",
        400,
      );
    }

    availableSeats = total_seats - sold;
  }

  const result = await client.query(
    `
      UPDATE events
      SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats),
        price = COALESCE($7, price),
        available_seats = COALESCE($8, available_seats),
        updated_at = NOW()
      WHERE id = $9
      RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      availableSeats,
      id,
    ],
  );

  await client.query("COMMIT");
  return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


const deleteEventFromDB = async (
  id: string,
  organizerId: number,
) => {
  if (!/^[1-9]\d*$/.test(id)) {
    throw eventError("Invalid event ID", 400);
  }

  const eventResult = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [id],
  );

  if (eventResult.rows.length === 0) {
    throw eventError("Event not found", 404);
  }

  const event = eventResult.rows[0];

  if (Number(event.organizer_id) !== organizerId) {
    throw eventError("You are not authorized to delete this event", 403);
  }

  const bookingResult = await pool.query(
    `
      SELECT id
      FROM bookings
      WHERE event_id = $1
      AND status = $2
      LIMIT 1
    `,
    [id, "confirmed"],
  );

  if (bookingResult.rows.length > 0) {
    throw eventError(
      "Cannot delete an event with confirmed bookings",
      400,
    );
  }

  const result = await pool.query(
    `
      DELETE FROM events
      WHERE id = $1
      RETURNING *
    `,
    [id],
  );

  return result.rows[0];
};

export const eventService = {
  createEventIntoDB,
  getAllEventIntoDB,
  getSingleEventIntoDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
