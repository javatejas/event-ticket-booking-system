const db = require("../config/database");

const bookTickets = (req, res) => {
  try {
    const eventId = Number(req.params.id);
    const userId = req.user.id;
    const { tickets } = req.body;

    // Validate ticket quantity
    if (!Number.isInteger(tickets) || tickets < 1) {
      return res.status(400).json({
        message: "Tickets must be a positive integer"
      });
    }

    // Check event
    const event = db.prepare(
      "SELECT * FROM events WHERE id = ?"
    ).get(eventId);

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    // Check event date
    if (new Date(event.event_date) <= new Date()) {
      return res.status(400).json({
        message: "Cannot book past events"
      });
    }

    // Check availability
    if (tickets > event.available_seats) {
      return res.status(400).json({
        message: "Not enough seats available"
      });
    }

    const totalPrice = event.ticket_price * tickets;

    // Perform booking and seat update atomically
    const createBooking = db.transaction(() => {
      const updateResult = db.prepare(`
        UPDATE events
        SET available_seats = available_seats - ?
        WHERE id = ?
          AND available_seats >= ?
      `).run(tickets, eventId, tickets);

      if (updateResult.changes !== 1) {
        throw new Error("Not enough seats available");
      }

      const result = db.prepare(`
        INSERT INTO bookings (
          user_id,
          event_id,
          tickets,
          total_price,
          status
        )
        VALUES (?, ?, ?, ?, 'confirmed')
      `).run(userId, eventId, tickets, totalPrice);

      return db.prepare(
        "SELECT * FROM bookings WHERE id = ?"
      ).get(result.lastInsertRowid);
    });

    const booking = createBooking();

    return res.status(201).json({
      message: "Tickets booked successfully",
      booking
    });

  } catch (error) {
    if (error.message === "Not enough seats available") {
      return res.status(400).json({
        message: error.message
      });
    }

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

const getMyBookings = (req, res) => {
  try {
    const userId = req.user.id;

    const bookings = db.prepare(`
      SELECT
        bookings.id,
        bookings.event_id,
        bookings.tickets,
        bookings.total_price,
        bookings.booking_date,
        bookings.status,
        events.name AS event_name,
        events.venue,
        events.event_date
      FROM bookings
      JOIN events ON bookings.event_id = events.id
      WHERE bookings.user_id = ?
      ORDER BY bookings.booking_date DESC
    `).all(userId);

    return res.status(200).json({ bookings });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

const cancelBooking = (req, res) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = req.user.id;

    const cancelTransaction = db.transaction(() => {
      const booking = db.prepare(`
        SELECT bookings.*, events.event_date
        FROM bookings
        JOIN events ON bookings.event_id = events.id
        WHERE bookings.id = ?
      `).get(bookingId);

      if (!booking) {
        return { status: 404, message: "Booking not found" };
      }

      if (booking.user_id !== userId) {
        return { status: 403, message: "You cannot cancel this booking" };
      }

      if (booking.status === "cancelled") {
        return { status: 400, message: "Booking already cancelled" };
      }

      if (new Date(booking.event_date) <= new Date()) {
        return { status: 400, message: "Cannot cancel past events" };
      }

      db.prepare(`
        UPDATE bookings
        SET status = 'cancelled'
        WHERE id = ?
      `).run(bookingId);

      db.prepare(`
        UPDATE events
        SET available_seats = available_seats + ?
        WHERE id = ?
      `).run(booking.tickets, booking.event_id);

      const updatedBooking = db.prepare(
        "SELECT * FROM bookings WHERE id = ?"
      ).get(bookingId);

      return {
        status: 200,
        booking: updatedBooking
      };
    });

    const result = cancelTransaction();

    if (result.status !== 200) {
      return res.status(result.status).json({
        message: result.message
      });
    }

    return res.status(200).json({
      message: "Booking cancelled successfully",
      booking: result.booking
    });

  } catch (error) {
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

module.exports = {
  bookTickets,
  getMyBookings,
    cancelBooking
};