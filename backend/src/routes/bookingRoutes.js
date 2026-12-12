const express = require("express");
const router = express.Router();

const {
  getMyBookings,
  cancelBooking
} = require("../controllers/bookingController");

const authenticateToken = require("../middleware/authMiddleware");

router.get("/me", authenticateToken, getMyBookings);
router.post("/:id/cancel", authenticateToken, cancelBooking);

module.exports = router;