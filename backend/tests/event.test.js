const request = require("supertest");
const app = require("../src/app");
const db = require("../src/config/database");

let userToken;
let adminToken;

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

  db.prepare("UPDATE users SET role = 'admin' WHERE email = ?")
    .run("admin@example.com");

  const adminLogin = await request(app)
    .post("/api/auth/login")
    .send({
      email: "admin@example.com",
      password: "password123"
    });

  adminToken = adminLogin.body.token;
});

describe("Event Management API", () => {

    test("should allow admin to add seats to an event", async () => {
  const created = await request(app)
    .post("/api/events")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      event_code: "EVT006",
      name: "Java Conference",
      venue: "Pune",
      category: "Technology",
      event_date: "2027-06-20T10:00:00",
      ticket_price: 500,
      total_seats: 100
    });

  const eventId = created.body.event.id;

  const response = await request(app)
    .post(`/api/events/${eventId}/add-seats`)
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ seats: 50 });

  expect(response.status).toBe(200);
  expect(response.body.event.total_seats).toBe(150);
  expect(response.body.event.available_seats).toBe(150);
});

test("should reject normal users from adding seats", async () => {
  const response = await request(app)
    .post("/api/events/1/add-seats")
    .set("Authorization", `Bearer ${userToken}`)
    .send({ seats: 50 });

  expect(response.status).toBe(403);
});


    test("should allow admin to delete an event", async () => {
  const created = await request(app)
    .post("/api/events")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      event_code: "EVT005",
      name: "Delete Test Workshop",
      venue: "Pune",
      category: "Workshop",
      event_date: "2027-05-20T10:00:00",
      ticket_price: 500,
      total_seats: 100
    });

  const eventId = created.body.event.id;

  const response = await request(app)
    .delete(`/api/events/${eventId}`)
    .set("Authorization", `Bearer ${adminToken}`);

  expect(response.status).toBe(200);
  expect(response.body.message).toBe("Event deleted successfully");
});

test("should reject normal users from deleting events", async () => {
  const response = await request(app)
    .delete("/api/events/1")
    .set("Authorization", `Bearer ${userToken}`);

  expect(response.status).toBe(403);
});



    test("should allow admin to update an event", async () => {
  const created = await request(app)
    .post("/api/events")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      event_code: "EVT004",
      name: "Old Workshop",
      venue: "Pune",
      category: "Workshop",
      event_date: "2027-04-20T10:00:00",
      ticket_price: 500,
      total_seats: 100
    });

  const eventId = created.body.event.id;

  const response = await request(app)
    .put(`/api/events/${eventId}`)
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      name: "Updated Java Workshop",
      ticket_price: 700
    });

  expect(response.status).toBe(200);
  expect(response.body.event.name).toBe("Updated Java Workshop");
  expect(response.body.event.ticket_price).toBe(700);
});



test("should search events by category", async () => {

  await request(app)
    .post("/api/events")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      event_code: "EVT003",
      name: "Java Workshop",
      venue: "Pune",
      category: "Workshop",
      event_date: "2027-03-20T10:00:00",
      ticket_price: 500,
      total_seats: 100
    });

  const response = await request(app)
    .get("/api/events/search?category=Workshop");

  expect(response.status).toBe(200);
  expect(response.body.events).toHaveLength(1);
  expect(response.body.events[0].category).toBe("Workshop");
});



  test("should return an empty event list when no events exist", async () => {
    const response = await request(app).get("/api/events");

    expect(response.status).toBe(200);
    expect(response.body.events).toEqual([]);
  });

  test("should allow admin to create an event", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        event_code: "EVT001",
        name: "Java Developer Workshop",
        venue: "Pune",
        category: "Workshop",
        event_date: "2027-01-20T10:00:00",
        ticket_price: 500,
        total_seats: 100
      });

    expect(response.status).toBe(201);
    expect(response.body.event.name).toBe("Java Developer Workshop");
    expect(response.body.event.available_seats).toBe(100);
  });

  test("should reject normal users from creating events", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        event_code: "EVT002",
        name: "Music Concert",
        venue: "Mumbai",
        category: "Music",
        event_date: "2027-02-20T18:00:00",
        ticket_price: 1000,
        total_seats: 200
      });

    expect(response.status).toBe(403);
  });
});