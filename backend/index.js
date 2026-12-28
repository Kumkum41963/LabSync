import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";

import connectDB from "./utils/dbConfig.js";

import userRoutes from "./routes/user.route.js";
import ticketRoutes from "./routes/ticket.route.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import commentRoutes from "./routes/comment.route.js";

import { serve } from "inngest/express";

import { inngest } from "./inngest/client.js";
import { onUserSignup } from "./inngest/functions/on-signup.js";
import { onTicketCreated } from "./inngest/functions/on-ticket-create.js";
import { onTicketUpdated } from "./inngest/functions/on-ticket-update.js";

const app = express();

const PORT = process.env.PORT || 3000;
const allowedOrigins = [process.env.LOCAL_APP_URL, process.env.PROD_APP_URL]
  .filter(Boolean)
  .map((origin) => origin.replace(/\/+$/, ""));

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));
app.use(express.json());

app.use("/api/auth", userRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use('/api', commentRoutes);

// Step 2: mount inngest on express 
app.use(
  "/api/inngest",
  serve({
    client: inngest,
    functions: [onTicketCreated, onUserSignup, onTicketUpdated],
  })
);

connectDB()
app.listen(PORT, () => console.log(`🚀 Server running on port http://localhost:${PORT}`));

