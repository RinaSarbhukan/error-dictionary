const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const request = require("supertest");
const app = require("../app");
const ErrorEntry = require("../models/ErrorEntry");
const User = require("../models/User");

const runId = `${Date.now()}-${process.pid}`;
const userEmail = `flow-user-${runId}@example.com`;
const adminEmail = `flow-admin-${runId}@example.com`;
const password = "flow-test-password";
const entryMessage = `Flowtest${runId} unique entry`;

let entryId;

beforeAll(async () => {
  if (!process.env.MONGO_URI_TEST) {
    throw new Error("Add MONGO_URI_TEST to your .env file");
  }

  await mongoose.connect(process.env.MONGO_URI_TEST);
  if (!mongoose.connection.name.endsWith("_test")) {
    throw new Error("Refusing to run tests on a database that is not a _test database");
  }

  await ErrorEntry.init();
});

afterAll(async () => {
  try {
    await Promise.all([
      ErrorEntry.deleteMany({ message: entryMessage }),
      User.deleteMany({ email: { $in: [userEmail, adminEmail] } }),
    ]);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
});

test("signup, login, submit, approve, search, and bookmark an entry", async () => {
  const userAgent = request.agent(app);
  const adminAgent = request.agent(app);

  const signup = await userAgent.post("/api/auth/signup").send({
    name: "Flow Test User",
    email: userEmail,
    password,
  });
  expect(signup.statusCode).toBe(201);

  const userLogin = await userAgent.post("/api/auth/login").send({
    email: userEmail,
    password,
  });
  expect(userLogin.statusCode).toBe(200);

  const admin = await User.create({
    name: "Flow Test Admin",
    email: adminEmail,
    password: await bcrypt.hash(password, 10),
    role: "admin",
  });
  expect(admin.role).toBe("admin");

  const adminLogin = await adminAgent.post("/api/auth/login").send({
    email: adminEmail,
    password,
  });
  expect(adminLogin.statusCode).toBe(200);
  expect(adminLogin.body.user.role).toBe("admin");

  const submission = await userAgent.post("/api/errors").send({
    message: entryMessage,
    category: "JavaScript",
    meaning: "A unique entry created for the full-flow test.",
    causes: ["Created to verify the Error Dictionary flow."],
    fix: "Verify the flow from submission through bookmarking.",
    example: "const flowTest = true;",
  });
  expect(submission.statusCode).toBe(201);
  entryId = submission.body._id;
  expect(submission.body.status).toBe("pending");

  const forbiddenApproval = await userAgent
    .patch(`/api/errors/${entryId}/status`)
    .send({ status: "approved" });
  expect(forbiddenApproval.statusCode).toBe(403);

  const approval = await adminAgent
    .patch(`/api/errors/${entryId}/status`)
    .send({ status: "approved" });
  expect(approval.statusCode).toBe(200);
  expect(approval.body.status).toBe("approved");

  const search = await request(app)
    .get("/api/errors/search")
    .query({ q: `Flowtest${runId}` });
  expect(search.statusCode).toBe(200);
  expect(search.body.some((entry) => entry._id === entryId)).toBe(true);

  const bookmark = await userAgent.post(`/api/bookmarks/${entryId}`);
  expect(bookmark.statusCode).toBe(200);

  const bookmarks = await userAgent.get("/api/bookmarks");
  expect(bookmarks.statusCode).toBe(200);
  expect(bookmarks.body.some((entry) => entry._id === entryId)).toBe(true);
});
