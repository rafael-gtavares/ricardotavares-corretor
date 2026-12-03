import mongoose from "mongoose";
import { env } from "./env.js";

mongoose.set("strictQuery", true);

export async function connectDatabase(uri = env.mongoUri) {
  if (!uri) throw new Error("MONGODB_URI não definida.");
  await mongoose.connect(uri);
  console.log(`[mongo] Conectado ao banco "${mongoose.connection.name}".`);
  return mongoose.connection;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
