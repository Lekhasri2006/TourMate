import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool } from "@neondatabase/serverless";
import { and, eq, desc, gte, sql } from "drizzle-orm";
import {
  users, emergencyContacts, safeZones, incidents, destinations, bookings,
  locationHistory, userPreferences, otpVerifications,
  type User, type InsertUser, type EmergencyContact, type InsertEmergencyContact,
  type SafeZone, type InsertSafeZone, type Incident, type InsertIncident,
  type Destination, type Booking, type InsertBooking, type LocationHistory,
  type InsertLocationHistory, type UserPreferences, type InsertUserPreferences,
  type OtpVerification, type InsertOtpVerification
} from "@shared/schema";
import { randomUUID } from "crypto";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  getUserByIdentifier(identifier: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;

  // OTP
  createOtpVerification(otp: InsertOtpVerification): Promise<OtpVerification>;
  getOtpVerification(identifier: string, otp: string): Promise<OtpVerification | undefined>;
  markOtpAsUsed(id: string): Promise<void>;

  // Emergency Contacts
  getEmergencyContacts(userId: string): Promise<EmergencyContact[]>;
  createEmergencyContact(contact: InsertEmergencyContact): Promise<EmergencyContact>;
  updateEmergencyContact(id: string, updates: Partial<InsertEmergencyContact>): Promise<EmergencyContact | undefined>;
  deleteEmergencyContact(id: string): Promise<void>;

  // Safe Zones
  getSafeZones(userId: string): Promise<SafeZone[]>;
  createSafeZone(safeZone: InsertSafeZone): Promise<SafeZone>;
  updateSafeZone(id: string, updates: Partial<InsertSafeZone>): Promise<SafeZone | undefined>;
  deleteSafeZone(id: string): Promise<void>;

  // Incidents
  getIncidents(userId: string): Promise<Incident[]>;
  getIncident(id: string): Promise<Incident | undefined>;
  createIncident(incident: InsertIncident): Promise<Incident>;
  updateIncident(id: string, updates: Partial<InsertIncident>): Promise<Incident | undefined>;

  // Destinations
  getDestinations(limit?: number): Promise<Destination[]>;
  getDestination(id: string): Promise<Destination | undefined>;
  getDestinationsByCategory(category: string): Promise<Destination[]>;
  searchDestinations(query: string): Promise<Destination[]>;

  // Bookings
  getBookings(userId: string): Promise<Booking[]>;
  getBooking(id: string): Promise<Booking | undefined>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBooking(id: string, updates: Partial<InsertBooking>): Promise<Booking | undefined>;

  // Location History
  addLocationHistory(location: InsertLocationHistory): Promise<LocationHistory>;
  getLocationHistory(userId: string, limit?: number): Promise<LocationHistory[]>;
  getCurrentLocation(userId: string): Promise<LocationHistory | undefined>;

  // User Preferences
  getUserPreferences(userId: string): Promise<UserPreferences | undefined>;
  createUserPreferences(preferences: InsertUserPreferences): Promise<UserPreferences>;
  updateUserPreferences(userId: string, updates: Partial<InsertUserPreferences>): Promise<UserPreferences | undefined>;
}

export class DbStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.phone, phone)).limit(1);
    return result[0];
  }

  async getUserByIdentifier(identifier: string): Promise<User | undefined> {
    const result = await db.select().from(users)
      .where(and(eq(users.email, identifier)) || and(eq(users.phone, identifier)))
      .limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const result = await db.update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  // OTP
  async createOtpVerification(otp: InsertOtpVerification): Promise<OtpVerification> {
    const result = await db.insert(otpVerifications).values(otp).returning();
    return result[0];
  }

  async getOtpVerification(identifier: string, otp: string): Promise<OtpVerification | undefined> {
    const result = await db.select().from(otpVerifications)
      .where(and(
        eq(otpVerifications.identifier, identifier),
        eq(otpVerifications.otp, otp),
        eq(otpVerifications.isUsed, false),
        gte(otpVerifications.expiresAt, new Date())
      ))
      .limit(1);
    return result[0];
  }

  async markOtpAsUsed(id: string): Promise<void> {
    await db.update(otpVerifications)
      .set({ isUsed: true })
      .where(eq(otpVerifications.id, id));
  }

  // Emergency Contacts
  async getEmergencyContacts(userId: string): Promise<EmergencyContact[]> {
    return await db.select().from(emergencyContacts)
      .where(and(eq(emergencyContacts.userId, userId), eq(emergencyContacts.isActive, true)))
      .orderBy(desc(emergencyContacts.createdAt));
  }

  async createEmergencyContact(contact: InsertEmergencyContact): Promise<EmergencyContact> {
    const result = await db.insert(emergencyContacts).values(contact).returning();
    return result[0];
  }

  async updateEmergencyContact(id: string, updates: Partial<InsertEmergencyContact>): Promise<EmergencyContact | undefined> {
    const result = await db.update(emergencyContacts)
      .set(updates)
      .where(eq(emergencyContacts.id, id))
      .returning();
    return result[0];
  }

  async deleteEmergencyContact(id: string): Promise<void> {
    await db.update(emergencyContacts)
      .set({ isActive: false })
      .where(eq(emergencyContacts.id, id));
  }

  // Safe Zones
  async getSafeZones(userId: string): Promise<SafeZone[]> {
    return await db.select().from(safeZones)
      .where(and(eq(safeZones.userId, userId), eq(safeZones.isActive, true)))
      .orderBy(desc(safeZones.createdAt));
  }

  async createSafeZone(safeZone: InsertSafeZone): Promise<SafeZone> {
    const result = await db.insert(safeZones).values(safeZone).returning();
    return result[0];
  }

  async updateSafeZone(id: string, updates: Partial<InsertSafeZone>): Promise<SafeZone | undefined> {
    const result = await db.update(safeZones)
      .set(updates)
      .where(eq(safeZones.id, id))
      .returning();
    return result[0];
  }

  async deleteSafeZone(id: string): Promise<void> {
    await db.update(safeZones)
      .set({ isActive: false })
      .where(eq(safeZones.id, id));
  }

  // Incidents
  async getIncidents(userId: string): Promise<Incident[]> {
    return await db.select().from(incidents)
      .where(eq(incidents.userId, userId))
      .orderBy(desc(incidents.createdAt));
  }

  async getIncident(id: string): Promise<Incident | undefined> {
    const result = await db.select().from(incidents).where(eq(incidents.id, id)).limit(1);
    return result[0];
  }

  async createIncident(incident: InsertIncident): Promise<Incident> {
    const result = await db.insert(incidents).values(incident).returning();
    return result[0];
  }

  async updateIncident(id: string, updates: Partial<InsertIncident>): Promise<Incident | undefined> {
    const result = await db.update(incidents)
      .set(updates)
      .where(eq(incidents.id, id))
      .returning();
    return result[0];
  }

  // Destinations
  async getDestinations(limit = 20): Promise<Destination[]> {
    return await db.select().from(destinations)
      .where(eq(destinations.isActive, true))
      .orderBy(desc(destinations.ratings))
      .limit(limit);
  }

  async getDestination(id: string): Promise<Destination | undefined> {
    const result = await db.select().from(destinations).where(eq(destinations.id, id)).limit(1);
    return result[0];
  }

  async getDestinationsByCategory(category: string): Promise<Destination[]> {
    return await db.select().from(destinations)
      .where(and(eq(destinations.category, category), eq(destinations.isActive, true)))
      .orderBy(desc(destinations.ratings));
  }

  async searchDestinations(query: string): Promise<Destination[]> {
    return await db.select().from(destinations)
      .where(and(
        eq(destinations.isActive, true),
        sql`${destinations.name} ILIKE ${`%${query}%`} OR ${destinations.description} ILIKE ${`%${query}%`}`
      ))
      .orderBy(desc(destinations.ratings));
  }

  // Bookings
  async getBookings(userId: string): Promise<Booking[]> {
    return await db.select().from(bookings)
      .where(eq(bookings.userId, userId))
      .orderBy(desc(bookings.createdAt));
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    const result = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1);
    return result[0];
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    const result = await db.insert(bookings).values(booking).returning();
    return result[0];
  }

  async updateBooking(id: string, updates: Partial<InsertBooking>): Promise<Booking | undefined> {
    const result = await db.update(bookings)
      .set(updates)
      .where(eq(bookings.id, id))
      .returning();
    return result[0];
  }

  // Location History
  async addLocationHistory(location: InsertLocationHistory): Promise<LocationHistory> {
    const result = await db.insert(locationHistory).values(location).returning();
    return result[0];
  }

  async getLocationHistory(userId: string, limit = 100): Promise<LocationHistory[]> {
    return await db.select().from(locationHistory)
      .where(eq(locationHistory.userId, userId))
      .orderBy(desc(locationHistory.timestamp))
      .limit(limit);
  }

  async getCurrentLocation(userId: string): Promise<LocationHistory | undefined> {
    const result = await db.select().from(locationHistory)
      .where(eq(locationHistory.userId, userId))
      .orderBy(desc(locationHistory.timestamp))
      .limit(1);
    return result[0];
  }

  // User Preferences
  async getUserPreferences(userId: string): Promise<UserPreferences | undefined> {
    const result = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1);
    return result[0];
  }

  async createUserPreferences(preferences: InsertUserPreferences): Promise<UserPreferences> {
    const result = await db.insert(userPreferences).values(preferences).returning();
    return result[0];
  }

  async updateUserPreferences(userId: string, updates: Partial<InsertUserPreferences>): Promise<UserPreferences | undefined> {
    const result = await db.update(userPreferences)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(userPreferences.userId, userId))
      .returning();
    return result[0];
  }
}

export const storage = new DbStorage();
