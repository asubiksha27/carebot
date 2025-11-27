import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "@shared/schema"; // your schema file
import "dotenv/config"; // loads .env

// Check env variables
if (!process.env.DB_HOST || !process.env.DB_USER || !process.env.DB_PASSWORD || !process.env.DB_NAME) {
  throw new Error("Please set DB_HOST, DB_USER, DB_PASSWORD, DB_NAME in your .env file");
}

// Create MySQL pool
export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: parseInt(process.env.DB_PORT || "3306", 10),
});

// Initialize Drizzle ORM with 'default' mode
export const db = drizzle(pool, { schema, mode: "default" });
