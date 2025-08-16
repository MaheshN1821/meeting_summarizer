import express from "express";
import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

router.post("/", async (req, res) => {
  try {
    const { transcript, instruction } = req.body;
    if (!transcript || !instruction) {
      return res
        .status(400)
        .json({ error: "Transcript and instruction required" });
    }

    const systemPrompt = `Summarize transcripts into clean notes. Follow user instruction strictly.`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.3,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Instruction: ${instruction}\n\nTranscript:\n${transcript}`,
        },
      ],
    });

    const text = completion?.choices?.[0]?.message?.content || "";
    res.json({ summary: text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to summarize" });
  }
});

export default router;
