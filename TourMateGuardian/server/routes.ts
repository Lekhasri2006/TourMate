import express, { type Express } from "express";
import { createServer, type Server } from "http";

// Extend session data interface
declare module 'express-session' {
  interface SessionData {
    userId?: string;
  }
}
import { z } from "zod";
import { fromZodError } from "zod-validation-error";
import { storage } from "./storage";
import {
  insertUserSchema, insertEmergencyContactSchema, insertSafeZoneSchema,
  insertIncidentSchema, insertBookingSchema, insertLocationHistorySchema,
  insertUserPreferencesSchema, insertOtpVerificationSchema
} from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// OTP generation and validation
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/send-otp", async (req, res) => {
    try {
      const { identifier } = z.object({
        identifier: z.string().email().or(z.string().min(10))
      }).parse(req.body);

      const otp = generateOTP();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      await storage.createOtpVerification({
        identifier,
        otp,
        expiresAt,
      });

      // In production, send OTP via SMS/email service
      console.log(`OTP for ${identifier}: ${otp}`);

      res.json({ message: "OTP sent successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      res.status(500).json({ message: "Failed to send OTP" });
    }
  });

  app.post("/api/auth/verify-otp", async (req, res) => {
    try {
      const { identifier, otp } = z.object({
        identifier: z.string(),
        otp: z.string().length(6)
      }).parse(req.body);

      const otpRecord = await storage.getOtpVerification(identifier, otp);
      if (!otpRecord) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
      }

      await storage.markOtpAsUsed(otpRecord.id);

      // Check if user exists
      let user = await storage.getUserByIdentifier(identifier);
      
      if (!user) {
        // Create new user
        const isEmail = identifier.includes('@');
        user = await storage.createUser({
          username: identifier,
          email: isEmail ? identifier : undefined,
          phone: !isEmail ? identifier : undefined,
          isEmailVerified: isEmail,
          isPhoneVerified: !isEmail,
          preferredLanguage: "en"
        });

        // Create default preferences
        await storage.createUserPreferences({
          userId: user.id,
          shareTrackingCode: `TM-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
        });
      } else {
        // Update verification status
        const updates = identifier.includes('@') 
          ? { isEmailVerified: true }
          : { isPhoneVerified: true };
        user = await storage.updateUser(user.id, updates);
      }

      req.session.userId = user!.id;
      res.json({ user });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      res.status(500).json({ message: "OTP verification failed" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  // Middleware to check authentication
  const requireAuth = async (req: any, res: any, next: any) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }
    
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "Invalid session" });
    }
    
    req.user = user;
    next();
  };

  // User routes
  app.get("/api/user/me", requireAuth, (req: any, res) => {
    res.json({ user: req.user });
  });

  app.put("/api/user/profile", requireAuth, async (req: any, res) => {
    try {
      const updates = insertUserSchema.partial().parse(req.body);
      const user = await storage.updateUser(req.user.id, updates);
      res.json({ user });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Emergency contacts routes
  app.get("/api/emergency-contacts", requireAuth, async (req: any, res) => {
    try {
      const contacts = await storage.getEmergencyContacts(req.user.id);
      res.json({ contacts });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch emergency contacts" });
    }
  });

  app.post("/api/emergency-contacts", requireAuth, async (req: any, res) => {
    try {
      const contactData = insertEmergencyContactSchema.parse({
        ...req.body,
        userId: req.user.id
      });
      const contact = await storage.createEmergencyContact(contactData);
      res.json({ contact });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      res.status(500).json({ message: "Failed to create emergency contact" });
    }
  });

  app.put("/api/emergency-contacts/:id", requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = insertEmergencyContactSchema.partial().parse(req.body);
      const contact = await storage.updateEmergencyContact(id, updates);
      res.json({ contact });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      res.status(500).json({ message: "Failed to update emergency contact" });
    }
  });

  app.delete("/api/emergency-contacts/:id", requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteEmergencyContact(id);
      res.json({ message: "Emergency contact deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete emergency contact" });
    }
  });

  // Safe zones routes
  app.get("/api/safe-zones", requireAuth, async (req: any, res) => {
    try {
      const safeZones = await storage.getSafeZones(req.user.id);
      res.json({ safeZones });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch safe zones" });
    }
  });

  app.post("/api/safe-zones", requireAuth, async (req: any, res) => {
    try {
      const safeZoneData = insertSafeZoneSchema.parse({
        ...req.body,
        userId: req.user.id
      });
      const safeZone = await storage.createSafeZone(safeZoneData);
      res.json({ safeZone });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      res.status(500).json({ message: "Failed to create safe zone" });
    }
  });

  app.put("/api/safe-zones/:id", requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = insertSafeZoneSchema.partial().parse(req.body);
      const safeZone = await storage.updateSafeZone(id, updates);
      res.json({ safeZone });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      res.status(500).json({ message: "Failed to update safe zone" });
    }
  });

  app.delete("/api/safe-zones/:id", requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteSafeZone(id);
      res.json({ message: "Safe zone deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete safe zone" });
    }
  });

  // Incidents routes
  app.get("/api/incidents", requireAuth, async (req: any, res) => {
    try {
      const incidents = await storage.getIncidents(req.user.id);
      res.json({ incidents });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch incidents" });
    }
  });

  app.post("/api/incidents", requireAuth, upload.array('photos', 5), async (req: any, res) => {
    try {
      const photos = req.files?.map((file: any) => `/uploads/${file.filename}`) || [];
      
      const incidentData = insertIncidentSchema.parse({
        ...req.body,
        userId: req.user.id,
        photos: photos.length > 0 ? photos : undefined
      });
      
      const incident = await storage.createIncident(incidentData);
      
      // In production, trigger emergency notifications here
      console.log(`Emergency incident created for user ${req.user.id}: ${incident.id}`);
      
      res.json({ incident });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      res.status(500).json({ message: "Failed to create incident" });
    }
  });

  app.get("/api/incidents/:id", requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      const incident = await storage.getIncident(id);
      if (!incident || incident.userId !== req.user.id) {
        return res.status(404).json({ message: "Incident not found" });
      }
      res.json({ incident });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch incident" });
    }
  });

  // Destinations routes
  app.get("/api/destinations", async (req, res) => {
    try {
      const { category, search, limit } = req.query;
      let destinations;
      
      if (search) {
        destinations = await storage.searchDestinations(search as string);
      } else if (category) {
        destinations = await storage.getDestinationsByCategory(category as string);
      } else {
        destinations = await storage.getDestinations(limit ? parseInt(limit as string) : undefined);
      }
      
      res.json({ destinations });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch destinations" });
    }
  });

  app.get("/api/destinations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const destination = await storage.getDestination(id);
      if (!destination) {
        return res.status(404).json({ message: "Destination not found" });
      }
      res.json({ destination });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch destination" });
    }
  });

  // Bookings routes
  app.get("/api/bookings", requireAuth, async (req: any, res) => {
    try {
      const bookings = await storage.getBookings(req.user.id);
      res.json({ bookings });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.post("/api/bookings", requireAuth, async (req: any, res) => {
    try {
      const bookingData = insertBookingSchema.parse({
        ...req.body,
        userId: req.user.id
      });
      const booking = await storage.createBooking(bookingData);
      res.json({ booking });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      res.status(500).json({ message: "Failed to create booking" });
    }
  });

  app.get("/api/bookings/:id", requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      const booking = await storage.getBooking(id);
      if (!booking || booking.userId !== req.user.id) {
        return res.status(404).json({ message: "Booking not found" });
      }
      res.json({ booking });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch booking" });
    }
  });

  app.put("/api/bookings/:id", requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = insertBookingSchema.partial().parse(req.body);
      const booking = await storage.updateBooking(id, updates);
      res.json({ booking });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      res.status(500).json({ message: "Failed to update booking" });
    }
  });

  // Location tracking routes
  app.post("/api/location/track", requireAuth, async (req: any, res) => {
    try {
      const locationData = insertLocationHistorySchema.parse({
        ...req.body,
        userId: req.user.id
      });
      const location = await storage.addLocationHistory(locationData);
      
      // Update user's current location
      await storage.updateUser(req.user.id, {
        currentLocation: locationData.location
      });
      
      res.json({ location });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      res.status(500).json({ message: "Failed to track location" });
    }
  });

  app.get("/api/location/history", requireAuth, async (req: any, res) => {
    try {
      const { limit } = req.query;
      const history = await storage.getLocationHistory(
        req.user.id, 
        limit ? parseInt(limit as string) : undefined
      );
      res.json({ history });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch location history" });
    }
  });

  app.get("/api/location/current", requireAuth, async (req: any, res) => {
    try {
      const location = await storage.getCurrentLocation(req.user.id);
      res.json({ location });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch current location" });
    }
  });

  // User preferences routes
  app.get("/api/preferences", requireAuth, async (req: any, res) => {
    try {
      const preferences = await storage.getUserPreferences(req.user.id);
      res.json({ preferences });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch preferences" });
    }
  });

  app.put("/api/preferences", requireAuth, async (req: any, res) => {
    try {
      const updates = insertUserPreferencesSchema.partial().parse(req.body);
      const preferences = await storage.updateUserPreferences(req.user.id, updates);
      res.json({ preferences });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: fromZodError(error).toString() });
      }
      res.status(500).json({ message: "Failed to update preferences" });
    }
  });

  // Data export routes
  app.get("/api/export/incidents", requireAuth, async (req: any, res) => {
    try {
      const incidents = await storage.getIncidents(req.user.id);
      const { format } = req.query;
      
      if (format === 'csv') {
        const csv = incidents.map(incident => ({
          id: incident.id,
          title: incident.title,
          description: incident.description,
          severity: incident.severity,
          status: incident.status,
          createdAt: incident.createdAt
        }));
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=incidents.csv');
        
        // Simple CSV conversion
        const headers = Object.keys(csv[0] || {});
        const csvContent = [
          headers.join(','),
          ...csv.map(row => headers.map(header => JSON.stringify(row[header as keyof typeof row])).join(','))
        ].join('\n');
        
        res.send(csvContent);
      } else {
        res.json({ incidents });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to export incidents" });
    }
  });

  // File serving for uploads
  app.use('/uploads', express.static('uploads'));

  const httpServer = createServer(app);
  return httpServer;
}
