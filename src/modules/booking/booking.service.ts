import { pool } from "../../db";

const bookEventTicketsIntoDB = async (payload:any
) => {
  const { event_id, attendee_id, tickets_booked,total_price } = payload;

  const result = await pool.query(
  `
  INSERT INTO bookings (
    event_id,
    attendee_id,
    tickets_booked,
    total_price
  )
  VALUES ($1, $2, $3, $4)
  RETURNING *
  `,
  [event_id, attendee_id, tickets_booked,total_price],
);
console.log(result.rows[0])
  return result.rows[0];
};

export const bookService = { bookEventTicketsIntoDB };
