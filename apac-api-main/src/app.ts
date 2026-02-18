import express from "express";
import cors from "cors";
import authRoutes from "./modules/auth/auth.routes";
import contentRoutes from "./modules/content/content.routes";
import chatbotRoutes from "./modules/chatbot/chatbot.routes";
import profileRoutes from "./modules/profile/profile.routes";
import onboardingRoutes from "./modules/onboarding/onboarding.routes";
import referenceDataRoutes from "./modules/reference-data/reference-data.routes";
import multimediaRoutes from "./modules/multimedia/multimedia.routes";
import skillRoutes from "./modules/skill/skill.routes"
import { handleGoogleAuth } from "./modules/auth/google";
import { loggingMiddleware } from "./middleware/dev/logging.middleware";
import devRoutes from "./modules/dev/dev.routes";
import path from "path";

const app = express();
app.use(
  cors({
    origin: [
      "http://localhost:3000", 
      "http://localhost:3001",
      
      "https://staging-dot-apac-innovation-exchange-temp.ts.r.appspot.com",
      "https://api-staging-dot-apac-innovation-exchange-temp.ts.r.appspot.com",

      "https://prod-dot-apac-innovation-exchange-temp.ts.r.appspot.com",
      "https://api-prod-dot-apac-innovation-exchange-temp.ts.r.appspot.com",
    ],
    credentials: true,
  })
);

app.use(express.json());

// Development logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(loggingMiddleware);
  app.use("/api/dev", devRoutes);
}
app.use("/api/auth", authRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/chatbot", chatbotRoutes);
app.post("/api/auth/google", handleGoogleAuth);
app.use("/api/profile", profileRoutes);
app.use("/api/onboarding", onboardingRoutes);
app.use("/api/reference-data", referenceDataRoutes);
app.use("/api/upload", multimediaRoutes);
app.use("/api/skills", skillRoutes);
app.get("/api/deploy", (req, res) => {
  res.json({ message: "Deployment easter egg!!!" });
});

app.get("/ok", (req, res) => {
  res.status(200).send("OK");
});

app.use(express.static(path.resolve("public")));

export default app;
