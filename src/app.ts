import dotenv from "dotenv";
dotenv.config();

import express from "express";
import path from "path";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import cors from "cors";

// ⬇️ Import your DB package (use the exact package.json "name" from NewsNexus08Db)
import { initModels, sequelize } from "newsnexus08db";

import indexRouter from "./routes/index";
import usersRouter from "./routes/users";

const app = express();
const port = process.env.PORT || 3000;

// CORS configuration
app.use(
	cors({
		credentials: true,
		exposedHeaders: ["Content-Disposition"], // <-- this line is key
	})
);

// Middleware configuration
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

app.use("/users", usersRouter);
app.use("/", indexRouter);

// Increase payload size for large files
app.use(express.json({ limit: "6gb" }));
app.use(express.urlencoded({ limit: "6gb", extended: true }));

// Initialize database and startup functions
async function initializeApp() {
	try {
		// Initialize and sync DB
		initModels();
		await sequelize.sync(); // or { alter: true } while iterating
		console.log("✅ Database connected & synced");
		console.log("✅ App initialization completed");
	} catch (err) {
		console.error("❌ App initialization failed:", err);
		process.exit(1);
	}
}

// Initialize the app when this module is imported
initializeApp();

// Start server if this file is run directly (for development)
if (require.main === module) {
	app.listen(port, () => {
		console.log(`✅ Development server running on http://localhost:${port}`);
	});
}

// Export the app for server.ts to use
export default app;
