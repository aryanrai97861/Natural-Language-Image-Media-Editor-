import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { imageEditRequestSchema } from "@shared/schema";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/edit-image", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: "No image file provided",
        });
      }

      const validationResult = imageEditRequestSchema.safeParse({
        instruction: req.body.instruction,
        model: req.body.model,
      });

      if (!validationResult.success) {
        return res.status(400).json({
          success: false,
          error: validationResult.error.errors[0]?.message || "Invalid request",
        });
      }

      const { instruction } = validationResult.data;

      // Use Pollinations.ai - completely free, no API key needed
      const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(instruction)}`;
      
      // Fetch the generated image
      const response = await fetch(pollinationsUrl);
      if (!response.ok) {
        throw new Error("Failed to generate image");
      }

      const arrayBuffer = await response.arrayBuffer();
      const resultBuffer = Buffer.from(arrayBuffer);
      const resultMimeType = "image/jpeg";

      const base64 = resultBuffer.toString("base64");
      const dataUrl = `data:${resultMimeType};base64,${base64}`;

      const originalBase64 = req.file.buffer.toString("base64");
      const originalDataUrl = `data:${req.file.mimetype};base64,${originalBase64}`;

      res.json({
        success: true,
        editedImage: dataUrl,
        originalImage: originalDataUrl,
        model: "pollinations",
        instruction,
        mimeType: resultMimeType,
      });
    } catch (error) {
      console.error("Image editing error:", error);
      
      let errorMessage = "Failed to process image";
      
      if (error instanceof Error) {
        errorMessage = error.message;
      }

      res.status(500).json({
        success: false,
        error: errorMessage,
      });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      hasApiKey: !!process.env.HUGGINGFACE_API_KEY,
    });
  });

  return httpServer;
}
