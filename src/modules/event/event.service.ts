import { pool } from "../../db";
import { IEvent } from "./event.interface";
import { JwtPayload } from "jsonwebtoken";

const createEventIntoDB = async (payload: any,) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = payload;

  const organizerId = await pool.query(
    `
        SELECT *
        FROM events WHERE organizer_id= $1
        `,
    [organizer_id],
  );
  console.log(organizerId)
 

  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    total_seats == null ||
    price == null
  ) {
    throw new Error("All event fields are required!");
  }

  if (!Number.isInteger(total_seats) || total_seats <= 0) {
    throw new Error("Total seats must be a positive integer!");
  }

  if (price < 0) {
    throw new Error("Price cannot be negative!");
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
      organizer_id 
    ],
  );

  return result.rows[0];
};

export const eventService = { createEventIntoDB };
