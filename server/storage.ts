import { users, assessments, chatSessions, chatMessages, type User, type InsertUser, type Assessment, type InsertAssessment, type ChatSession, type InsertChatSession, type ChatMessage, type InsertChatMessage } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";
import MemoryStore from "memorystore";

const PostgresSessionStore = connectPg(session);
const MemorySessionStore = MemoryStore(session);

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createAssessment(assessment: InsertAssessment & { userId: string; riskScore: number; riskLevel: string; recommendations: string[] }): Promise<Assessment>;
  getUserAssessments(userId: string): Promise<Assessment[]>;
  getLatestAssessment(userId: string): Promise<Assessment | undefined>;
  
  createChatSession(session: InsertChatSession & { userId: string }): Promise<ChatSession>;
  getUserChatSessions(userId: string): Promise<ChatSession[]>;
  getChatSession(sessionId: string): Promise<ChatSession | undefined>;
  
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getSessionMessages(sessionId: string): Promise<ChatMessage[]>;
  
  sessionStore: any;
}

export class DatabaseStorage implements IStorage {
  public sessionStore: any;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createAssessment(assessment: InsertAssessment & { userId: string; riskScore: number; riskLevel: string; recommendations: string[] }): Promise<Assessment> {
    const [newAssessment] = await db
      .insert(assessments)
      .values(assessment)
      .returning();
    return newAssessment;
  }

  async getUserAssessments(userId: string): Promise<Assessment[]> {
    return await db
      .select()
      .from(assessments)
      .where(eq(assessments.userId, userId))
      .orderBy(desc(assessments.createdAt));
  }

  async getLatestAssessment(userId: string): Promise<Assessment | undefined> {
    const [latest] = await db
      .select()
      .from(assessments)
      .where(eq(assessments.userId, userId))
      .orderBy(desc(assessments.createdAt))
      .limit(1);
    return latest || undefined;
  }

  async createChatSession(session: InsertChatSession & { userId: string }): Promise<ChatSession> {
    const [newSession] = await db
      .insert(chatSessions)
      .values(session)
      .returning();
    return newSession;
  }

  async getUserChatSessions(userId: string): Promise<ChatSession[]> {
    return await db
      .select()
      .from(chatSessions)
      .where(eq(chatSessions.userId, userId))
      .orderBy(desc(chatSessions.createdAt));
  }

  async getChatSession(sessionId: string): Promise<ChatSession | undefined> {
    const [session] = await db
      .select()
      .from(chatSessions)
      .where(eq(chatSessions.id, sessionId));
    return session || undefined;
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [newMessage] = await db
      .insert(chatMessages)
      .values(message)
      .returning();
    return newMessage;
  }

  async getSessionMessages(sessionId: string): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.sessionId, sessionId))
      .orderBy(chatMessages.createdAt);
  }
}

// In-memory storage implementation (no database required)
export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private usersByUsername: Map<string, User> = new Map();
  private assessments: Map<string, Assessment> = new Map();
  private chatSessionsMap: Map<string, ChatSession> = new Map();
  private chatMessagesMap: Map<string, ChatMessage> = new Map();
  public sessionStore: any;

  constructor() {
    this.sessionStore = new MemorySessionStore({
      checkPeriod: 86400000 // prune expired entries every 24h
    });
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return this.usersByUsername.get(username.toLowerCase());
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return undefined; // Email not used in current schema
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const user: User = {
      id: this.generateId(),
      username: insertUser.username,
      email: insertUser.email,
      name: insertUser.name,
      password: insertUser.password,
      createdAt: new Date(),
    };
    this.users.set(user.id, user);
    this.usersByUsername.set(user.username.toLowerCase(), user);
    return user;
  }

  async createAssessment(assessment: InsertAssessment & { userId: string; riskScore: number; riskLevel: string; recommendations: string[] }): Promise<Assessment> {
    const newAssessment: Assessment = {
      id: this.generateId(),
      ...assessment,
      createdAt: new Date(),
    };
    this.assessments.set(newAssessment.id, newAssessment);
    return newAssessment;
  }

  async getUserAssessments(userId: string): Promise<Assessment[]> {
    return Array.from(this.assessments.values())
      .filter(a => a.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getLatestAssessment(userId: string): Promise<Assessment | undefined> {
    const userAssessments = await this.getUserAssessments(userId);
    return userAssessments[0];
  }

  async createChatSession(session: InsertChatSession & { userId: string }): Promise<ChatSession> {
    const newSession: ChatSession = {
      id: this.generateId(),
      ...session,
      createdAt: new Date(),
    };
    this.chatSessionsMap.set(newSession.id, newSession);
    return newSession;
  }

  async getUserChatSessions(userId: string): Promise<ChatSession[]> {
    return Array.from(this.chatSessionsMap.values())
      .filter(s => s.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getChatSession(sessionId: string): Promise<ChatSession | undefined> {
    return this.chatSessionsMap.get(sessionId);
  }

  async createChatMessage(message: InsertChatMessage & { sessionId: string }): Promise<ChatMessage> {
    const newMessage: ChatMessage = {
      id: this.generateId(),
      sessionId: message.sessionId,
      sender: message.sender,
      message: message.message,
      createdAt: new Date(),
    };
    this.chatMessagesMap.set(newMessage.id, newMessage);
    return newMessage;
  }

  async getSessionMessages(sessionId: string): Promise<ChatMessage[]> {
    return Array.from(this.chatMessagesMap.values())
      .filter(m => m.sessionId === sessionId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }
}

// Use in-memory storage to avoid database issues
export const storage = new MemStorage();
