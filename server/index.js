import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));


const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    const ok = /^image\/(jpeg|png|webp|gif)$/i.test(file.mimetype || "");
    if (ok) cb(null, true);
    else cb(new Error("Только изображения: JPEG, PNG, WebP, GIF"), false);
  },
});

const UNIFORM_PROMPT = process.env.UNIFORM_PROMPT || `
Transform this photo into a professional staff portrait for CleanWhale. Requirements:
- Same person, keep the face clearly recognizable.
- Professional pose: shoulders to camera, neutral friendly expression, chest-up framing.
- Natural skin retouch: smooth, even tone, no heavy filters.
- Dress the person in CleanWhale uniform: plain short-sleeved t-shirt in CleanWhale blue (the brand color: solid royal blue, no logo, no text).
- Background: always plain white, same on every photo (no objects, no gradient, no shadows on the backdrop).
- Photorealistic, consistent lighting. Output a single professional portrait image.
`.trim();

async function processPhotoWithGemini(buffer, mimeType) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");

  const ai = new GoogleGenAI({ apiKey });

  const base64 = buffer.toString("base64");
  const contents = [
    { text: UNIFORM_PROMPT },
    {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: base64,
      },
    },
  ];

  const model = process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image";
  // Варианты: gemini-2.5-flash-image, gemini-3.1-flash-image-preview (см. ai.google.dev)
  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      responseModalities: ["TEXT", "IMAGE"],
    },
  });

  const candidate = response.candidates?.[0];
  if (!candidate?.content?.parts) {
    const reason = candidate?.finishReason || response.promptFeedback?.blockReason || "unknown";
    throw new Error(`Gemini did not return an image. Reason: ${reason}`);
  }

  for (const part of candidate.content.parts) {
    if (part.inlineData?.data) {
      return Buffer.from(part.inlineData.data, "base64");
    }
  }

  throw new Error("Gemini response did not contain image data");
}

app.post("/api/process-photo", upload.single("photo"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Нужно загрузить фото (поле photo)" });
    }

    const { buffer, mimetype } = req.file;
    const outBuffer = await processPhotoWithGemini(buffer, mimetype);

    res.set({
      "Content-Type": "image/png",
      "Content-Length": outBuffer.length,
    });
    res.send(outBuffer);
  } catch (err) {
    console.error("process-photo error:", err.message);
    res.status(500).json({
      error: err.message || "Ошибка обработки фото",
    });
  }
});

app.get("/api/health", (_, res) => res.json({ ok: true }));

app.use(express.static(path.join(__dirname, "..")));
app.get("/", (_, res) => res.sendFile(path.join(__dirname, "..", "index.html")));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server http://localhost:${PORT}`);
});
