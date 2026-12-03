import { pool } from "../../db";
import { IEvent, IUpdateEvents } from "./event.interface";

const eventError = (message: string, statusCode: number) =>
  Object.assign(new Error(message), { statusCode });

const createEventIntoDB = async (payload: IEvent,organizerId: number) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload;

 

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
      organizerId
    ],
  );

  return result.rows[0];
};

const getAllEventIntoDB = async (payload: any) => {
  const result = await pool.query(`
      SELECT * FROM events
      `);
  // console.log(result.rows[0])
  return result;
};
const getSingleEventIntoDB = async (id: string) => {
  if (!/^[1-9]\d*$/.test(id)) {
    throw eventError("invalid id", 400);
  }
  const result = await pool.query(
    `
      SELECT * FROM events
   WHERE id = $1
      `,
    [id],
  );

  if (!result.rows[0]) {
    throw eventError("event not found", 404);
  }

  return result;
};
const updateEventIntoDB = async (payload: IUpdateEvents, id: string) => {
  if (!/^[1-9]\d*$/.test(id)) throw eventError("invalid id", 400);
  const { title, description, category, date, location, total_seats, price } =
    payload;
  const result = await pool.query(
    `
      UPDATE events
      SET title= COALESCE($1,title),
      description= COALESCE($2,description),
      category= COALESCE($3,category),
      date= COALESCE($4,date),
      location= COALESCE($5,location),
      total_seats= COALESCE($6,total_seats),
      price= COALESCE($7,price)
      WHERE id = $8
      RETURNING *
      `,
    [title, description, category, date, location, total_seats, price, id],
  );
  if (!result.rows[0]) throw eventError("event not found", 404);
  return result;
};
const deleteEventFromDB = async (id: string) => {
  if (!/^[1-9]\d*$/.test(id)) throw eventError("invalid id", 400);
  const result = await pool.query(
    `
  DELETE FROM events 
  WHERE id=$1
  RETURNING *
  `,
    [id],
  );
  if (!result.rows[0]) throw eventError("event not found", 404);
  return result;
};
export const eventService = {
  createEventIntoDB,
  getAllEventIntoDB,
  getSingleEventIntoDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
