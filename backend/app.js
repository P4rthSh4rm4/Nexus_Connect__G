import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = process.env.GEMINI_API_KEY;

app.post("/api/notice-chat", async (req, res) => {
  try {
    const { noticeText, question } = req.body;

    const endpoint =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

    const body = {
      contents: [
        {
          role: "user",
          parts: [
            {
              text:
                "You are a helpful assistant for a college notice board. " +
                "Answer briefly and clearly using ONLY this notice text.\n\n" +
                "NOTICE:\n" + noticeText + "\n\n" +
                "User question: " + question
            }
          ]
        }
      ]
    };

    const response = await fetch(endpoint + `?key=${API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    const textBody = await response.text();
    if (!response.ok) {
      console.error("Gemini HTTP error:", response.status, textBody);
      return res
        .status(500)
        .json({ error: "Gemini HTTP error", status: response.status, body: textBody });
    }

    const data = JSON.parse(textBody);
    const candidate = data.candidates && data.candidates[0];
    const parts = candidate && candidate.content && candidate.content.parts;
    const answer = parts && parts.length
      ? parts.map(p => p.text || "").join(" ")
      : "Sorry, I could not find an answer.";

    res.json({ answer });
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: "Server error", detail: String(err) });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});
