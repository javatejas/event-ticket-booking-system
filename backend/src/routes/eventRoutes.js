const express = require("express");
const router = express.Router();
const { bookTickets } = require("../controllers/bookingController");

const {
  getAllEvents,
  createEvent,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats
} = require("../controllers/eventController");

const authenticateToken = require("../middleware/authMiddleware");
const authorizeAdmin = require("../middleware/adminMiddleware");

router.get("/search", searchEvents);
router.get("/", getAllEvents);
router.post("/:id/book", authenticateToken, bookTickets);

router.post(
  "/",
  authenticateToken,
  authorizeAdmin,
  createEvent,
);

router.put(
  "/:id",
  authenticateToken,
  authorizeAdmin,
  updateEvent
);

router.delete(
  "/:id",
  authenticateToken,
  authorizeAdmin,
  deleteEvent
);

router.post(
  "/:id/add-seats",
  authenticateToken,
  authorizeAdmin,
  addSeats
);

module.exports = router;