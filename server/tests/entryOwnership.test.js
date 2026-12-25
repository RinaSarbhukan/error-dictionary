const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const app = require("../app");
const ErrorEntry = require("../models/ErrorEntry");
const User = require("../models/User");

let owner;
let otherUser;
let admin;
let userIds = [];

const authCookie = (user) =>
  `token=${jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  })}`;

const entryData = (message) => ({
  message,
  category: "JavaScript",
  meaning: "A test entry meaning.",
  causes: ["A test cause."],
  fix: "Use the test fix.",
  example: "const value = true;",
});

beforeAll(async () => {
  if (!process.env.MONGO_URI_TEST) {
    throw new Error("Add MONGO_URI_TEST to your .env file");
  }
  await mongoose.connect(process.env.MONGO_URI_TEST);
  if (!mongoose.connection.name.endsWith("_test")) {
    throw new Error("Refusing to run tests on a database that is not a _test database");
  }

  const suffix = Date.now();
  [owner, otherUser, admin] = await User.create([
    {
      name: "Entry Owner",
      email: `entry-owner-${suffix}@example.com`,
      password: "test-password",
    },
    {
      name: "Other User",
      email: `entry-other-${suffix}@example.com`,
      password: "test-password",
    },
    {
      name: "Entry Admin",
      email: `entry-admin-${suffix}@example.com`,
      password: "test-password",
      role: "admin",
    },
  ]);
  userIds = [owner._id, otherUser._id, admin._id];
});

afterAll(async () => {
  if (userIds.length) {
    await ErrorEntry.deleteMany({ submittedBy: { $in: userIds } });
    await User.deleteMany({ _id: { $in: userIds } });
  }
  await mongoose.disconnect();
});

describe("Entry ownership routes", () => {
  test("GET /api/errors/mine returns only the signed-in user's entries", async () => {
    const ownEntry = await ErrorEntry.create({
      ...entryData("Owner-only entry"),
      submittedBy: owner._id,
    });
    const otherEntry = await ErrorEntry.create({
      ...entryData("Other user's entry"),
      submittedBy: otherUser._id,
    });

    const res = await request(app)
      .get("/api/errors/mine")
      .set("Cookie", authCookie(owner));

    expect(res.statusCode).toBe(200);
    expect(res.body.map((entry) => entry._id)).toContain(ownEntry.id);
    expect(res.body.map((entry) => entry._id)).not.toContain(otherEntry.id);
  });

  test("POST /api/errors sets ownership and pending status from the session", async () => {
    const res = await request(app)
      .post("/api/errors")
      .set("Cookie", authCookie(owner))
      .send({
        ...entryData("Created by owner"),
        status: "approved",
        submittedBy: otherUser._id,
        createdBy: otherUser._id,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.status).toBe("pending");
    expect(res.body.submittedBy).toBe(owner.id);
  });

  test("PUT /api/errors/:id lets the owner edit and resets status to pending", async () => {
    const entry = await ErrorEntry.create({
      ...entryData("Approved before edit"),
      status: "approved",
      submittedBy: owner._id,
    });

    const res = await request(app)
      .put(`/api/errors/${entry.id}`)
      .set("Cookie", authCookie(owner))
      .send({ ...entryData("Updated by owner"), status: "rejected" });

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Updated by owner");
    expect(res.body.status).toBe("pending");
  });

  test("PUT /api/errors/:id rejects a different non-admin user", async () => {
    const entry = await ErrorEntry.create({
      ...entryData("Not owned by requester"),
      submittedBy: otherUser._id,
    });

    const res = await request(app)
      .put(`/api/errors/${entry.id}`)
      .set("Cookie", authCookie(owner))
      .send(entryData("Unauthorized update"));

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toBe("Not your entry");
  });

  test("PUT /api/errors/:id lets an admin edit without resetting status", async () => {
    const entry = await ErrorEntry.create({
      ...entryData("Admin edit target"),
      status: "approved",
      submittedBy: otherUser._id,
    });

    const res = await request(app)
      .put(`/api/errors/${entry.id}`)
      .set("Cookie", authCookie(admin))
      .send(entryData("Updated by admin"));

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("Updated by admin");
    expect(res.body.status).toBe("approved");
  });

  test("PUT /api/errors/:id returns client errors for invalid ids and entry data", async () => {
    const invalidId = await request(app)
      .put("/api/errors/not-an-id")
      .set("Cookie", authCookie(owner))
      .send(entryData("Invalid id"));
    const missingEntry = await request(app)
      .put(`/api/errors/${new mongoose.Types.ObjectId()}`)
      .set("Cookie", authCookie(owner))
      .send(entryData("Missing entry"));
    const invalidData = await request(app)
      .put(`/api/errors/${(await ErrorEntry.create({
        ...entryData("Validation target"),
        submittedBy: owner._id,
      })).id}`)
      .set("Cookie", authCookie(owner))
      .send({ ...entryData(""), message: "" });

    expect(invalidId.statusCode).toBe(400);
    expect(missingEntry.statusCode).toBe(404);
    expect(invalidData.statusCode).toBe(400);
  });

  test("PATCH /api/errors/:id/status is admin-only and reviews pending entries once", async () => {
    const entry = await ErrorEntry.create({
      ...entryData("Pending review target"),
      submittedBy: owner._id,
    });

    const forbidden = await request(app)
      .patch(`/api/errors/${entry.id}/status`)
      .set("Cookie", authCookie(owner))
      .send({ status: "approved" });
    expect(forbidden.statusCode).toBe(403);
    expect(forbidden.body.message).toBe("Admins only");

    const invalidStatus = await request(app)
      .patch(`/api/errors/${entry.id}/status`)
      .set("Cookie", authCookie(admin))
      .send({ status: "pending" });
    expect(invalidStatus.statusCode).toBe(400);

    const reviewed = await request(app)
      .patch(`/api/errors/${entry.id}/status`)
      .set("Cookie", authCookie(admin))
      .send({ status: "rejected" });
    expect(reviewed.statusCode).toBe(200);
    expect(reviewed.body.status).toBe("rejected");

    const reviewedAgain = await request(app)
      .patch(`/api/errors/${entry.id}/status`)
      .set("Cookie", authCookie(admin))
      .send({ status: "approved" });
    expect(reviewedAgain.statusCode).toBe(404);
    expect(reviewedAgain.body.message).toBe("No pending entry found");

    const approvalTarget = await ErrorEntry.create({
      ...entryData("Pending approval target"),
      submittedBy: owner._id,
    });
    const approved = await request(app)
      .patch(`/api/errors/${approvalTarget.id}/status`)
      .set("Cookie", authCookie(admin))
      .send({ status: "approved" });
    expect(approved.statusCode).toBe(200);
    expect(approved.body.status).toBe("approved");
  });
});
