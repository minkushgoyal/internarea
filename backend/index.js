const express = require("express");
const cors = require("cors");
const { connect } = require("./db");
const router = require("./Routes/index");

const app = express();
const port = process.env.PORT || 5000;

// Allowed origins
const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:3000",
  "http://127.0.0.1:3000",
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin (Postman, server-to-server)
      if (!origin) {
        return callback(null, true);
      }

      // Allow localhost
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      // Allow all Vercel deployments of this project
      if (
        origin.endsWith(".vercel.app") &&
        origin.includes("internarea")
      ) {
        return callback(null, true);
      }

      console.log("Blocked Origin:", origin);

      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Handle preflight requests
app.options("*", cors());

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

app.get("/", (req, res) => {
  res.status(200).json({
    message: "InternArea API is running",
  });
});

app.use("/api", router);

app.use((req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use((error, req, res, next) => {
  console.error(error);

  res.status(error.status || 500).json({
    error: error.message || "Internal server error",
  });
});

const startServer = async () => {
  try {
    await connect();

    app.listen(port, () => {
      console.log("✅ Server Running");
      console.log(`API available at http://localhost:${port}/api`);
      console.log("Allowed Origins:", allowedOrigins);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };