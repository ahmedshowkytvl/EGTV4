// Load environment variables FIRST - before any other imports
import dotenv from "dotenv";
dotenv.config();

import express, { type Request, Response, NextFunction } from "express";
import cors from "cors";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import path from "path";
import { db } from "./db";
import session from "express-session";
import passport from "passport";
import { setupAdmin } from "./admin-setup";
import { setupUnifiedAuth } from "./unified-auth";
import { setupHeroSlidesRoutes } from "./hero-slides-routes";
import { setupUploadRoutes } from "./upload-routes";
import MemoryStoreFactory from "memorystore";

// Database URL should be provided by Replit environment

const app = express();

// Middleware
app.use(
  cors({
    credentials: true,
    origin: true,
  }),
); // استخدام cors with credentials
app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: false, limit: "25mb" }));

// Session configuration with memory store for development
const MemoryStore = MemoryStoreFactory(session);

app.use(
  session({
    secret:
      process.env.SESSION_SECRET || "your-secret-key-change-in-production",
    store: new MemoryStore({
      checkPeriod: 86400000, // prune expired entries every 24h
    }),
    resave: true, // Force session to save even if unmodified
    saveUninitialized: false,
    rolling: true, // Reset session expiration on each request
    name: 'sahara.sid', // Custom session name
    cookie: {
      secure: false, // Set to true in production with HTTPS
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: 'lax', // Prevent CSRF while allowing cross-origin requests
    },
  }),
);

// Initialize passport
app.use(passport.initialize());
app.use(passport.session());

// Minimal session debugging - only for authentication failures
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    // Only log session issues for critical admin operations
    if (req.path.includes('/api/admin/') && !(req.session as any)?.user) {
      console.log(`⚠️ Missing session for admin route: ${req.method} ${req.path}`);
    }
    next();
  });
}

// Serve static files from the public directory
app.use("/uploads", express.static(path.join(process.cwd(), "public/uploads")));

// Optimized request logging - only in development mode and for slow requests
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    const start = Date.now();
    const path = req.path;

    res.on("finish", () => {
      const duration = Date.now() - start;
      // Only log API requests that take longer than 100ms or have error status
      if (path.startsWith("/api") && (duration > 100 || res.statusCode >= 400)) {
        const logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
        log(logLine);
      }
    });

    next();
  });
}

(async () => {
  try {
    // Setup core application components silently
    const SKIP_VERBOSE_STARTUP = process.env.SKIP_VERBOSE_STARTUP !== 'false';
    
    if (!SKIP_VERBOSE_STARTUP) {
      console.log("🚀 Starting Sahara Journeys application...");
    }

    // Setup admin users (only run if needed)
    try {
      await setupAdmin();
      if (!SKIP_VERBOSE_STARTUP) console.log("✅ Admin setup completed");
    } catch (error) {
      console.error("❌ Admin setup failed:", error);
    }

    // Setup authentication and routes
    try {
      setupUnifiedAuth(app);
      setupHeroSlidesRoutes(app);
      setupUploadRoutes(app);

      // Serve static files from public directory
      app.use(
        "/uploads",
        express.static(path.join(process.cwd(), "public/uploads")),
      );

      if (!SKIP_VERBOSE_STARTUP) {
        console.log("✅ Core application setup completed");
      }
    } catch (error) {
      console.error("❌ Application setup failed:", error);
    }

    // Add missing API endpoints before route registration
    const { storage } = await import("./storage");

    // Translations API
    app.get("/api/translations", async (req, res) => {
      try {
        const translations = await storage.listTranslations();
        res.json(translations);
      } catch (error) {
        console.error("Error fetching translations:", error);
        res.status(500).json({ message: "Failed to fetch translations" });
      }
    });

    // Tour Categories API
    app.get("/api/tour-categories", async (req, res) => {
      try {
        const active = req.query.active === "true" ? true : undefined;
        const categories = await storage.listTourCategories(active);
        res.json(categories);
      } catch (error) {
        console.error("Error fetching tour categories:", error);
        res.status(500).json({ message: "Failed to fetch tour categories" });
      }
    });

    // Site language settings API
    app.get("/api/translations/settings", async (req, res) => {
      try {
        const settings = await storage.getSiteLanguageSettings();
        if (!settings || settings.length === 0) {
          return res.json({
            defaultLanguage: "en",
            availableLanguages: ["en", "ar"],
            rtlLanguages: ["ar"],
          });
        }
        res.json(settings[0]);
      } catch (error) {
        console.error("Error fetching language settings:", error);
        res.status(500).json({ message: "Failed to fetch language settings" });
      }
    });

    // Hotel Features API endpoints
    app.get("/api/admin/hotel-facilities", async (req, res) => {
      try {
        const facilities = await storage.listHotelFacilities();
        res.json(facilities);
      } catch (error) {
        console.error("Error fetching hotel facilities:", error);
        res.status(500).json({ message: "Failed to fetch hotel facilities" });
      }
    });

    app.get("/api/admin/hotel-highlights", async (req, res) => {
      try {
        const highlights = await storage.listHotelHighlights();
        res.json(highlights);
      } catch (error) {
        console.error("Error fetching hotel highlights:", error);
        res.status(500).json({ message: "Failed to fetch hotel highlights" });
      }
    });

    app.get("/api/admin/cleanliness-features", async (req, res) => {
      try {
        const features = await storage.listCleanlinessFeatures();
        res.json(features);
      } catch (error) {
        console.error("Error fetching cleanliness features:", error);
        res
          .status(500)
          .json({ message: "Failed to fetch cleanliness features" });
      }
    });

    // Lightweight API monitoring - only log slow requests
    app.use("/api/*", (req, res, next) => {
      const start = Date.now();
      res.on("finish", () => {
        const duration = Date.now() - start;
        // Only log slow requests (>300ms) or errors
        if (duration > 300 || res.statusCode >= 400) {
          console.log(`⚠️ Slow API: ${req.method} ${req.originalUrl} ${res.statusCode} in ${duration}ms`);
        }
      });
      next();
    });

    // Register API routes BEFORE frontend setup
    let server: any;
    try {
      server = await registerRoutes(app);
      if (!SKIP_VERBOSE_STARTUP) {
        console.log("✅ API routes registered successfully");
      }

      if (!server) {
        throw new Error(
          "Server creation failed - no server returned from registerRoutes",
        );
      }
    } catch (error) {
      console.error("❌ Route registration failed:", error);
      throw error;
    }

    // Serve the admin test page
    app.get("/admin-test", (req, res) => {
      res.sendFile(
        path.join(process.cwd(), "client", "public", "admin-test.html"),
      );
    });

    // Optional: Run database health check without blocking startup
    if (!SKIP_VERBOSE_STARTUP) {
      console.log("⚠️  Skipping automatic database initialization to prevent startup delays");
      console.log("💡 Database is already configured and ready to use");
    }
    
    (async () => {
      try {
        const { db } = await import("./db");
        const { sql } = await import("drizzle-orm");
        await db.execute(sql`SELECT 1 as test`);
        if (!SKIP_VERBOSE_STARTUP) {
          console.log("✅ Database connection verified");
        }
      } catch (error) {
        console.log("⚠️  Database connection check failed:", (error as Error).message);
      }
    })();



    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";

      res.status(status).json({ message });
      // Consider logging the error here instead of throwing to prevent crashing
      console.error("Error:", err);
    });

    // Cart endpoints are handled in routes.ts - no duplicate needed here

    // Setup frontend serving AFTER all API routes are registered
    // This prevents Vite's catch-all from intercepting API requests
    if (app.get("env") === "development") {
      await setupVite(app, server);
      if (!SKIP_VERBOSE_STARTUP) {
        console.log("✅ Vite development setup completed");
      }
    } else {
      serveStatic(app);
      if (!SKIP_VERBOSE_STARTUP) {
        console.log("✅ Static file serving setup completed");
      }
    }

    // ALWAYS serve the app on port 3000
    // this serves both the API and the client.
    // Using port 3000 as requested
    const port = parseInt(process.env.PORT || "3000"); // Use PORT environment variable, fallback to 3000
    
    // Validate port number
    if (isNaN(port) || port < 1 || port > 65535) {
      throw new Error(`Invalid port number: ${process.env.PORT}. Port must be between 1 and 65535.`);
    }

    await new Promise<void>((resolve, reject) => {
      server.listen(port, "0.0.0.0", (err?: Error) => {
        if (err) {
          console.error(`❌ Failed to start server on port ${port}:`, err);
          reject(err);
        } else {
          log(`✅ Server serving on port ${port}`);
          console.log(`🌍 Application available at http://localhost:${port}`);
          resolve();
        }
      });
    });
  } catch (error) {
    console.error("Failed to initialize application:", error);
    process.exit(1);
  }
})();
