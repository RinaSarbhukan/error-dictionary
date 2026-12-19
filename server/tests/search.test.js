const mongoose = require("mongoose");
const request = require("supertest");
const app = require("../app");
const ErrorEntry = require("../models/ErrorEntry");

beforeAll(async () => {
  if (!process.env.MONGO_URI_TEST) {
    throw new Error("Add MONGO_URI_TEST to your .env file");
  }
  await mongoose.connect(process.env.MONGO_URI_TEST);
  if (!mongoose.connection.name.endsWith("_test")) {
    throw new Error("Refusing to run tests on a database that is not a _test database");
  }
  await ErrorEntry.init(); // waits until the text index exists
  await ErrorEntry.deleteMany({});
  await ErrorEntry.create([
    {
      message: "Cannot read properties of undefined",
      category: "JavaScript",
      meaning: "A property was used on an undefined value.",
      fix: "Check the value first.",
      status: "approved",
    },
    {
      message: "Too many re-renders",
      category: "React",
      meaning: "A component keeps updating its own state.",
      fix: "Call setters inside handlers.",
      status: "approved",
    },
    {
      message: "Secret pending entry about undefined",
      category: "JavaScript",
      meaning: "Not approved yet.",
      fix: "Wait for an admin.",
      status: "pending",
    },
  ]);
});

afterAll(async () => {
  await ErrorEntry.deleteMany({});
  await mongoose.disconnect();
});

describe("GET /api/errors/search", () => {
  test("finds an approved entry by a word", async () => {
    const res = await request(app).get("/api/errors/search?q=undefined");

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].message).toBe("Cannot read properties of undefined");
  });

  test("never returns pending entries", async () => {
    const res = await request(app).get("/api/errors/search");

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body.every((e) => e.status === "approved")).toBe(true);
  });

  test("filters by category", async () => {
    const res = await request(app).get("/api/errors/search?category=React");

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].category).toBe("React");
  });

  test("rejects an invalid category with 400", async () => {
    const res = await request(app).get("/api/errors/search?category=Python");

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Invalid category");
  });

  test("returns an empty list when nothing matches", async () => {
    const res = await request(app).get("/api/errors/search?q=zzzz");

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });
});