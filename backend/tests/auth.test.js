const request = require("supertest");
const app = require("../src/app");

describe("User Registration API", () => {


test("should login successfully and return a JWT token", async () => {

  const user = {
    name: "Login Test",
    email: `login${Date.now()}@example.com`,
    password: "Password123!"
  };

  // First register the user
  await request(app)
    .post("/api/auth/register")
    .send(user);

  // Then login using the same credentials
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: user.email,
      password: user.password
    });

  expect(response.statusCode).toBe(200);

  expect(response.body.message).toBe("Login successful");

  expect(response.body.token).toBeDefined();

  expect(response.body.user.email).toBe(user.email);

  expect(response.body.user).not.toHaveProperty("password");

});



test("should access profile using a valid JWT token", async () => {

  const user = {
    name: "Profile Test",
    email: `profile${Date.now()}@example.com`,
    password: "Password123!"
  };

  await request(app)
    .post("/api/auth/register")
    .send(user);

  const loginResponse = await request(app)
    .post("/api/auth/login")
    .send({
      email: user.email,
      password: user.password
    });

  const token = loginResponse.body.token;

  const response = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${token}`);

  expect(response.statusCode).toBe(200);
  expect(response.body.user.email).toBe(user.email);
  expect(response.body.user.name).toBe(user.name);

});



test("should reject duplicate email registration", async () => {
  const user = {
    name: "Duplicate Test",
    email: `duplicate${Date.now()}@example.com`,
    password: "Password123!"
  };

  // First registration should succeed
  const firstResponse = await request(app)
    .post("/api/auth/register")
    .send(user);

  expect(firstResponse.statusCode).toBe(201);

  // Second registration with the same email should fail
  const secondResponse = await request(app)
    .post("/api/auth/register")
    .send(user);

  expect(secondResponse.statusCode).toBe(409);

  expect(secondResponse.body.message).toBe(
    "Email already registered"
  );
});


    test("should reject an invalid email address", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test User",
      email: "invalid-email",
      password: "Password123!"
    });

  expect(response.statusCode).toBe(400);

  expect(response.body.message).toBe(
    "Please provide a valid email address"
  );
});

  test("should register a new user successfully", async () => {

    const newUser = {
      name: "Test User",
      email: `test${Date.now()}@example.com`,
      password: "Password123!"
    };

    const response = await request(app)
      .post("/api/auth/register")
      .send(newUser);

    expect(response.statusCode).toBe(201);

    expect(response.body.message).toBe(
      "User registered successfully"
    );

    expect(response.body.user).toHaveProperty("id");
    expect(response.body.user.name).toBe(newUser.name);
    expect(response.body.user.email).toBe(newUser.email);

    expect(response.body.user).not.toHaveProperty("password");
  });

});