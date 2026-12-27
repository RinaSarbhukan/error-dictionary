require("dotenv").config();
require("dns").setServers(["8.8.8.8", "1.1.1.1"]);

const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const { z } = require("zod");
const ErrorEntry = require("./models/ErrorEntry");
const { createErrorSchema } = require("./Validators/Schemas");

const errorsPath = path.join(__dirname, "data", "errors.json");
const data = JSON.parse(fs.readFileSync(errorsPath, "utf8"));
const errors = z.array(createErrorSchema).parse(data);

const seedErrors = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  try {
    const operations = errors.map((error) => ({
      updateOne: {
        filter: { message: error.message },
        update: {
          $setOnInsert: {
            ...error,
            status: "approved",
          },
        },
        upsert: true,
      },
    }));

    const result = await ErrorEntry.bulkWrite(operations, { ordered: false });
    console.log(`Inserted ${result.upsertedCount} new error entries.`);
  } finally {
    await mongoose.disconnect();
  }
};

seedErrors().catch((error) => {
  console.error("Failed to seed error entries:", error);
  process.exitCode = 1;
});
