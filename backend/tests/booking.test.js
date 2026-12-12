const request = require("supertest");
const app = require("../src/app");
const db = require("../src/config/database");

let userToken;
let adminToken;
let eventId;

beforeEach(async () => {
  db.prepare("DELETE FROM bookings").run();
  db.prepare("DELETE FROM events").run();
  db.prepare("DELETE FROM users").run();

  const user = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test User",
      email: "user@example.com",
      password: "password123"
    });

  const userLogin = await request(app)
    .post("/api/auth/login")
    .send({
      email: "user@example.com",
      password: "password123"
    });

  userToken = userLogin.body.token;

  const admin = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test Admin",
      email: "admin@example.com",
      password: "password123"
    });

  db.prepare(
    "UPDATE users SET role = 'admin' WHERE email = ?"
  ).run("admin@example.com");

  const adminLogin = await request(app)
    .post("/api/auth/login")
    .send({
      email: "admin@example.com",
      password: "password123"
    });

  adminToken = adminLogin.body.token;

  const event = await request(app)
    .post("/api/events")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      event_code: "BOOK001",
      name: "Java Developer Workshop",
      venue: "Pune",
      category: "Workshop",
      event_date: "2027-06-20T10:00:00",
      ticket_price: 500,
      total_seats: 100
    });

  eventId = event.body.event.id;
});

describe("Ticket Booking API", () => {

    test("should allow a user to cancel their booking", async () => {
  const bookingResponse = await request(app)
    .post(`/api/events/${eventId}/book`)
    .set("Authorization", `Bearer ${userToken}`)
    .send({ tickets: 2 });

  const bookingId = bookingResponse.body.booking.id;

  const response = await request(app)
    .post(`/api/bookings/${bookingId}/cancel`)
    .set("Authorization", `Bearer ${userToken}`);

  expect(response.status).toBe(200);
  expect(response.body.booking.status).toBe("cancelled");

  const event = db.prepare(
    "SELECT available_seats FROM events WHERE id = ?"
  ).get(eventId);

  expect(event.available_seats).toBe(100);
});

test("should prevent another user from cancelling a booking", async () => {
  const booking = await request(app)
    .post(`/api/events/${eventId}/book`)
    .set("Authorization", `Bearer ${userToken}`)
    .send({ tickets: 2 });

  const response = await request(app)
    .post(`/api/bookings/${booking.body.booking.id}/cancel`)
    .set("Authorization", `Bearer ${adminToken}`);

  expect(response.status).toBe(403);
});

test("should prevent cancelling an already cancelled booking", async () => {
  const booking = await request(app)
    .post(`/api/events/${eventId}/book`)
    .set("Authorization", `Bearer ${userToken}`)
    .send({ tickets: 2 });

  const bookingId = booking.body.booking.id;

  await request(app)
    .post(`/api/bookings/${bookingId}/cancel`)
    .set("Authorization", `Bearer ${userToken}`);

  const response = await request(app)
    .post(`/api/bookings/${bookingId}/cancel`)
    .set("Authorization", `Bearer ${userToken}`);

  expect(response.status).toBe(400);
  expect(response.body.message).toBe("Booking already cancelled");
});

test("should reject cancellation of a nonexistent booking", async () => {
  const response = await request(app)
    .post("/api/bookings/99999/cancel")
    .set("Authorization", `Bearer ${userToken}`);

  expect(response.status).toBe(404);
});


    test("should reject zero tickets", async () => {
  const response = await request(app)
    .post(`/api/events/${eventId}/book`)
    .set("Authorization", `Bearer ${userToken}`)
    .send({ tickets: 0 });

  expect(response.status).toBe(400);
});

test("should reject booking more seats than available", async () => {
  const response = await request(app)
    .post(`/api/events/${eventId}/book`)
    .set("Authorization", `Bearer ${userToken}`)
    .send({ tickets: 101 });

  expect(response.status).toBe(400);
  expect(response.body.message).toBe("Not enough seats available");
});

test("should reject booking without authentication", async () => {
  const response = await request(app)
    .post(`/api/events/${eventId}/book`)
    .send({ tickets: 2 });

  expect(response.status).toBe(401);
});

test("should reject booking for a nonexistent event", async () => {
  const response = await request(app)
    .post("/api/events/99999/book")
    .set("Authorization", `Bearer ${userToken}`)
    .send({ tickets: 2 });

  expect(response.status).toBe(404);
});

test("should return bookings for the logged-in user", async () => {
  await request(app)
    .post(`/api/events/${eventId}/book`)
    .set("Authorization", `Bearer ${userToken}`)
    .send({ tickets: 2 });

  const response = await request(app)
    .get("/api/bookings/me")
    .set("Authorization", `Bearer ${userToken}`);

  expect(response.status).toBe(200);
  expect(response.body.bookings).toHaveLength(1);
  expect(response.body.bookings[0].tickets).toBe(2);
  expect(response.body.bookings[0].total_price).toBe(1000);
});


  test("should book tickets successfully", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body.booking.tickets).toBe(2);
    expect(response.body.booking.total_price).toBe(1000);
    expect(response.body.booking.status).toBe("confirmed");

    const event = db.prepare(
      "SELECT available_seats FROM events WHERE id = ?"
    ).get(eventId);

    expect(event.available_seats).toBe(98);
  });
});