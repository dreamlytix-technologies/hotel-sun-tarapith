import "server-only";
import mongoose from "mongoose";
import { Rooms, Bookings, Nights, Hits } from "./models.ts";
import { sampleRooms } from "./seed.ts";

/**
 * Bookings use transactions, so MongoDB must be a replica set (Atlas always is).
 * With USE_MEMORY_DB=true and no MONGODB_URI, development gets a temporary one that is lost on restart.
 */
const g = globalThis as unknown as { __hotelSunDb?: Promise<void> };

export const isDemoMode = () => !process.env.MONGODB_URI && process.env.USE_MEMORY_DB !== "true";

async function uri(): Promise<string> {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
  if (process.env.USE_MEMORY_DB === "true" && !process.env.VERCEL) {
    const { MongoMemoryReplSet } = await import("mongodb-memory-server");
    const server = await MongoMemoryReplSet.create({
      replSet: { count: 1 },
      instanceOpts: [{ launchTimeout: 120_000 }],
    });
    return server.getUri("hotel-sun");
  }
  throw new Error("MONGODB_URI is not set. See README.md.");
}

async function connect() {
  await mongoose.connect(await uri(), {
    dbName: process.env.MONGODB_DB || undefined,
    serverSelectionTimeoutMS: 10_000,
  });
  await Promise.all([Rooms.init(), Bookings.init(), Nights.init(), Hits.init()]);
  if ((await Rooms.estimatedDocumentCount()) === 0) {
    await Rooms.bulkWrite(
      sampleRooms.map((r) => ({ updateOne: { filter: { slug: r.slug }, update: { $setOnInsert: r }, upsert: true } })),
    );
  }
}

export function connectDB(): Promise<void> {
  g.__hotelSunDb ??= connect().catch(async (err) => {
    g.__hotelSunDb = undefined;
    await mongoose.disconnect().catch(() => {});
    throw err;
  });
  return g.__hotelSunDb;
}
