// storage.ts
import mysql from "mysql2/promise";
import session from "express-session";
import MySQLStoreImport from "express-mysql-session";

// --------------------------
// MySQL Connection
// --------------------------
export const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "carebot",
});

// --------------------------
// Session store
// --------------------------
const MySQLStore = MySQLStoreImport(session);

export const sessionStore = new MySQLStore({
  expiration: 1000 * 60 * 60 * 24 * 7, // 1 week
  endConnectionOnClose: true,
  createDatabaseTable: true,
}, db as any);

// --------------------------
// User functions
// --------------------------
export async function getUser(id: number) {
  const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [id]);
  return (rows as any[])[0];
}

export async function getUserByUsername(username: string) {
  const [rows] = await db.query("SELECT * FROM users WHERE username = ?", [username]);
  return (rows as any[])[0];
}

export async function getUserByEmail(email: string) {
  const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
  return (rows as any[])[0];
}

export async function createUser(user: { username: string; name: string; email: string; password: string }) {
  const { username, name, email, password } = user;
  const [result] = await db.query(
    "INSERT INTO users (username, name, email, password) VALUES (?, ?, ?, ?)",
    [username, name, email, password]
  );
  const insertId = (result as any).insertId;
  return getUser(insertId);
}

// --------------------------
// Assessment functions
// --------------------------
export async function createAssessment(assessment: {
  user_id: number;
  age: number;
  bmi: number;
  glucose: number;
  insulin: number;
  risk_score: number;
  risk_level: string;
  recommendations?: string;
  score?: number;
}) {
  const { user_id, age, bmi, glucose, insulin, risk_score, risk_level, recommendations = "", score = 0 } = assessment;
  const [result] = await db.query(
    `INSERT INTO assessments 
     (user_id, age, bmi, glucose, insulin, risk_score, risk_level, recommendations, score)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [user_id, age, bmi, glucose, insulin, risk_score, risk_level, recommendations, score]
  );
  const insertId = (result as any).insertId;
  const [rows] = await db.query("SELECT * FROM assessments WHERE id = ?", [insertId]);
  return (rows as any[])[0];
}

export async function getAssessmentsByUser(user_id: number) {
  const [rows] = await db.query("SELECT * FROM assessments WHERE user_id = ?", [user_id]);
  return rows as any[];
}

export async function getLatestAssessment(user_id: number) {
  const [rows] = await db.query(
    "SELECT * FROM assessments WHERE user_id = ? ORDER BY created_at DESC LIMIT 1",
    [user_id]
  );
  return (rows as any[])[0];
}

// --------------------------
// Export as a single object
// --------------------------
export const storage = {
  db,
  sessionStore,
  getUser,
  getUserByUsername,
  getUserByEmail,
  createUser,
  createAssessment,
  getAssessmentsByUser,
  getLatestAssessment,
};
