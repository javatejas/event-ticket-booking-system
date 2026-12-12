const db = require("../config/database");

const getAllEvents = (req, res) => {
  try {
    const events = db.prepare(`
      SELECT *
      FROM events
      WHERE datetime(event_date) >= datetime('now')
      ORDER BY datetime(event_date) ASC
    `).all();

    return res.status(200).json({ events });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};


//Event Creation
const createEvent = (req, res) => {
  try {
    const {
      event_code,
      name,
      venue,
      category,
      event_date,
      ticket_price,
      total_seats
    } = req.body;

    if (
      !event_code ||
      !name ||
      !venue ||
      !category ||
      !event_date ||
      ticket_price === undefined ||
      total_seats === undefined
    ) {
      return res.status(400).json({
        message: "All event fields are required"
      });
    }

    if (
      !Number.isFinite(Number(ticket_price)) ||
      Number(ticket_price) < 0 ||
      !Number.isInteger(Number(total_seats)) ||
      Number(total_seats) < 1 ||
      Number.isNaN(Date.parse(event_date))
    ) {
      return res.status(400).json({
        message: "Invalid event details"
      });
    }

    const result = db.prepare(`
      INSERT INTO events (
        event_code, name, venue, category,
        event_date, ticket_price, total_seats, available_seats
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      event_code.trim(),
      name.trim(),
      venue.trim(),
      category.trim(),
      event_date,
      Number(ticket_price),
      Number(total_seats),
      Number(total_seats)
    );

    const event = db.prepare(
      "SELECT * FROM events WHERE id = ?"
    ).get(result.lastInsertRowid);

    return res.status(201).json({
      message: "Event created successfully",
      event
    });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "Event code already exists"
      });
    }

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};


const searchEvents = (req, res) => {
  try {
    const {
      name,
      venue,
      category,
      startDate,
      endDate,
      minPrice,
      maxPrice
    } = req.query;

    let query = `
      SELECT * FROM events
      WHERE datetime(event_date) >= datetime('now')
    `;

    const params = [];

    if (name) {
      query += " AND name LIKE ?";
      params.push(`%${name}%`);
    }

    if (venue) {
      query += " AND venue LIKE ?";
      params.push(`%${venue}%`);
    }

    if (category) {
      query += " AND category = ?";
      params.push(category);
    }

    if (startDate) {
      query += " AND date(event_date) >= date(?)";
      params.push(startDate);
    }

    if (endDate) {
      query += " AND date(event_date) <= date(?)";
      params.push(endDate);
    }

    if (minPrice !== undefined) {
      query += " AND ticket_price >= ?";
      params.push(Number(minPrice));
    }

    if (maxPrice !== undefined) {
      query += " AND ticket_price <= ?";
      params.push(Number(maxPrice));
    }

    query += " ORDER BY datetime(event_date) ASC";

    const events = db.prepare(query).all(...params);

    return res.status(200).json({ events });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

const updateEvent = (req, res) => {
  try {
    const eventId = req.params.id;

    const existingEvent = db.prepare(
      "SELECT * FROM events WHERE id = ?"
    ).get(eventId);

    if (!existingEvent) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    const {
      name,
      venue,
      category,
      event_date,
      ticket_price,
      total_seats
    } = req.body;

    const updated = {
      name: name ?? existingEvent.name,
      venue: venue ?? existingEvent.venue,
      category: category ?? existingEvent.category,
      event_date: event_date ?? existingEvent.event_date,
      ticket_price: ticket_price ?? existingEvent.ticket_price,
      total_seats: total_seats ?? existingEvent.total_seats
    };

    if (
      !updated.name.trim() ||
      !updated.venue.trim() ||
      !updated.category.trim() ||
      Number(updated.ticket_price) < 0 ||
      !Number.isFinite(Number(updated.ticket_price)) ||
      !Number.isInteger(Number(updated.total_seats)) ||
      Number(updated.total_seats) < 1 ||
      Number.isNaN(Date.parse(updated.event_date))
    ) {
      return res.status(400).json({
        message: "Invalid event details"
      });
    }

    const bookedSeats =
      existingEvent.total_seats - existingEvent.available_seats;

    if (Number(updated.total_seats) < bookedSeats) {
      return res.status(400).json({
        message: "Total seats cannot be less than booked seats"
      });
    }

    const availableSeats =
      Number(updated.total_seats) - bookedSeats;

    db.prepare(`
      UPDATE events
      SET name = ?,
          venue = ?,
          category = ?,
          event_date = ?,
          ticket_price = ?,
          total_seats = ?,
          available_seats = ?
      WHERE id = ?
    `).run(
      updated.name.trim(),
      updated.venue.trim(),
      updated.category.trim(),
      updated.event_date,
      Number(updated.ticket_price),
      Number(updated.total_seats),
      availableSeats,
      eventId
    );

    const event = db.prepare(
      "SELECT * FROM events WHERE id = ?"
    ).get(eventId);

    return res.status(200).json({
      message: "Event updated successfully",
      event
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

const deleteEvent = (req, res) => {
  try {
    const eventId = req.params.id;

    const event = db.prepare(
      "SELECT * FROM events WHERE id = ?"
    ).get(eventId);

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    db.prepare(
      "DELETE FROM events WHERE id = ?"
    ).run(eventId);

    return res.status(200).json({
      message: "Event deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

const addSeats = (req, res) => {
  try {
    const eventId = req.params.id;
    const { seats } = req.body;

    if (!Number.isInteger(seats) || seats < 1) {
      return res.status(400).json({
        message: "Seats must be a positive integer"
      });
    }

    const event = db.prepare(
      "SELECT * FROM events WHERE id = ?"
    ).get(eventId);

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    db.prepare(`
      UPDATE events
      SET total_seats = total_seats + ?,
          available_seats = available_seats + ?
      WHERE id = ?
    `).run(seats, seats, eventId);

    const updatedEvent = db.prepare(
      "SELECT * FROM events WHERE id = ?"
    ).get(eventId);

    return res.status(200).json({
      message: "Seats added successfully",
      event: updatedEvent
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

module.exports = {
  getAllEvents ,
  createEvent ,
  searchEvents,
    updateEvent,
    deleteEvent,
    addSeats
};