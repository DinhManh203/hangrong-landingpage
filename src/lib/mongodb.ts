import "server-only";

import dns from "node:dns";
import { type Db, MongoClient } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & {
  __mongoClientPromise?: Promise<MongoClient>;
};

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI?.trim());
}

async function createConnectedClient(uri: string): Promise<MongoClient> {
  const options = { serverSelectionTimeoutMS: 8000, maxPoolSize: 10 };
  try {
    const client = new MongoClient(uri, options);
    return await client.connect();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // Windows local resolvers sometimes refuse UDP SRV lookups for mongodb+srv; fall back cleanly
    if (uri.startsWith("mongodb+srv://") && /querySrv|ECONNREFUSED|ESERVFAIL|ETIMEOUT/i.test(message)) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
      const retryClient = new MongoClient(uri, options);
      return await retryClient.connect();
    }
    throw error;
  }
}

export async function getMongoDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (!globalForMongo.__mongoClientPromise) {
    globalForMongo.__mongoClientPromise = createConnectedClient(uri).catch((error) => {
      globalForMongo.__mongoClientPromise = undefined;
      throw error;
    });
  }

  const client = await globalForMongo.__mongoClientPromise;
  return client.db(process.env.MONGODB_DB?.trim() || "hangrong_lp");
}
