const request = require("supertest");
const app = require("../src/app");

describe("Health Check API", () => {
    test("should return API is running", async () => {
        const response = await request(app).get("/api/health");
        expect(response.status).toBe(200);
        expect(response.body).toEqual({ message: "Event Ticket Booking API is running" });
    });
});