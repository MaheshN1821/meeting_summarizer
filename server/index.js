import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import summarizeRoute from "./routes/summarize.js";
import sendRoute from "./routes/send.js";

dotenv.config();

const app = express();

const allowedOrigins = [
  "https://ai-meeting-summarizer-eta.vercel.app",
  "https://www.ai-meeting-summarizer-eta.vercel.app",
];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type", "Authorization"],
  maxAge: 86400,
};

app.use(cors(corsOptions));
app.use(express.json());

app.use("/api/summarize", summarizeRoute);
app.use("/api/send", sendRoute);

app.get("/", (req, res) => {
  res.status(200).json("Hello World!");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
