import express from "express";
import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();
const router = express.Router();

function parseRecipients(to) {
  return String(to)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

router.post("/", async (req, res) => {
  try {
    const { to, subject, body } = req.body;
    const toList = parseRecipients(to);

    if (!toList.length || !body) {
      return res.status(400).json({ error: "Recipients and body required" });
    }

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: toList,
      subject: subject || "Meeting Summary",
      text: body,
    };

    const info = await transporter.sendMail(mailOptions);

    // console.log("Email sent:", info.messageId);

    res.json({ ok: true, id: info.messageId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to send email" });
  }
});

export default router;
