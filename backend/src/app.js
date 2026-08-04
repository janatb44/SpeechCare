const express = require("express");
const cors = require("cors");

const pool = require("./config/database");

const authRoutes = require("./routes/authRoutes");
const patientRoutes = require("./routes/patientRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const sessionRoutes = require("./routes/sessionRoutes");
const goalRoutes = require("./routes/goalRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const documentRoutes = require("./routes/documentRoutes");
const settingsRoutes = require("./routes/settingsRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const notFoundMiddleware = require("./middleware/notFoundMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

/* ===========================
   CORS
=========================== */

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      const isVercelDomain =
        origin &&
        /^https:\/\/.+\.vercel\.app$/.test(origin);

      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        isVercelDomain
      ) {
        callback(null, true);
        return;
      }

      callback(
        new Error(
          `Origin not allowed by CORS: ${origin}`
        )
      );
    },

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

/* ===========================
   Middleware
=========================== */

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);

/* ===========================
   API Routes
=========================== */

app.use("/api/auth", authRoutes);

app.use("/api/patients", patientRoutes);

app.use(
  "/api/appointments",
  appointmentRoutes
);

app.use("/api/sessions", sessionRoutes);

app.use("/api/goals", goalRoutes);

app.use("/api/payments", paymentRoutes);

app.use("/api/documents", documentRoutes);

app.use("/api/settings", settingsRoutes);

app.use(
  "/api/notifications",
  notificationRoutes
);

app.use("/api/dashboard", dashboardRoutes);

/* ===========================
   Public Routes
=========================== */

app.get("/", (request, response) => {
  response.json({
    message:
      "SpeechCare Backend Running",
  });
});

app.get(
  "/api/health",
  async (request, response) => {
    try {
      const result =
        await pool.query(
          "SELECT NOW() AS current_time"
        );

      response.json({
        status: "success",
        message:
          "Backend and database are connected.",
        databaseTime:
          result.rows[0].current_time,
      });
    } catch (error) {
      console.error(
        "Health check error:",
        error
      );

      response.status(500).json({
        status: "error",
        message:
          "Could not connect to the database.",
      });
    }
  }
);

/* ===========================
   Error Handling
   These must remain last
=========================== */

app.use(notFoundMiddleware);

app.use(errorMiddleware);

module.exports = app;