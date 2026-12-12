const express = require("express");
require("dotenv").config();
const cors = require("cors");
const authenticateToken = require("./middleware/authMiddleware");
const authorizeAdmin = require("./middleware/adminMiddleware");
const eventRoutes = require("./routes/eventRoutes");
const bookingRoutes = require("./routes/bookingRoutes");


const app = express();

app.use(cors());
app.use(express.json());

//Health Check API 
app.get("/api/health", (req, res) => {
    res.status(200).json({ message: "Event Ticket Booking API is running" });
});


//User Registration API Checks
const authRoutes = require("./routes/authRouts");


app.use("/api/auth",authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);


module.exports = app;