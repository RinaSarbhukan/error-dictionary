const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const request = require("supertest");
const app = require("../app");
const User = require("../models/User");

const EMAIL = "tester@example.com";
const PASSWORD = "password123";

beforeAll(async () => {
  if (!process.env.MONGO_URI_TEST) {
    throw new Error("Add MONGO_URI_TEST to your .env file");
  }
  await mongoose.connect(process.env.MONGO_URI_TEST);
  if (!mongoose.connection.name.endsWith("_test")) {
    throw new Error("Refusing to run tests on a database that is not a _test database");
  }
  await User.deleteMany({});
  await User.create({
    name: "Tester",
    email: EMAIL,
    password: await bcrypt.hash(PASSWORD, 10),
  });
});

afterAll(async () => {
  await User.deleteMany({});
  await mongoose.disconnect();
});

describe("POST /api/auth/login", () => {
  test("logs in with the right password and sets an httpOnly cookie", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: EMAIL, password: PASSWORD });

    expect(res.statusCode).toBe(200);
    expect(res.body.email).toBe(EMAIL);
    expect(res.body.password).toBeUndefined();
    expect(res.headers["set-cookie"][0]).toMatch(/token=/);
    expect(res.headers["set-cookie"][0]).toMatch(/HttpOnly/);
  });

  test("rejects a wrong password with 401", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: EMAIL, password: "wrongpassword" });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe("Invalid email or password");
  });

  test("rejects an unknown email with the same 401 message", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "nobody@example.com", password: PASSWORD });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toBe("Invalid email or password");
  });

  test("rejects a missing password with 400", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: EMAIL });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Validation failed");
  });
});

describe("Protected routes", () => {
  test("POST /api/errors without logging in returns 401", async () => {
    const res = await request(app).post("/api/errors").send({ message: "x" });

    expect(res.statusCode).toBe(401);
  });
});