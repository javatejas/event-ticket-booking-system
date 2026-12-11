const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

//Health Check API 
app.get("/api/health", (req, res) => {
    res.status(200).json({ message: "Event Ticket Booking API is running" });
});

module.exports = app;