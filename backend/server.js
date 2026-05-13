require("dotenv").config();
const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;

// 🔑 Read from .env (SAFE)
const API_KEY = process.env.OPENROUTER_API_KEY;

if (!API_KEY) {
  console.error("❌ Missing OPENROUTER_API_KEY in .env");
  process.exit(1);
}

// Root route
app.get("/", (req, res) => {
  res.send("HirePrep AI Backend Running 🚀");
});

// Common headers (fixes 401)
const headers = {
  Authorization: `Bearer ${API_KEY}`,
  "Content-Type": "application/json",
  "HTTP-Referer": "http://localhost:3000",
  "X-Title": "HirePrep AI",
};

// ===============================
// ✅ GENERATE QUESTIONS
// ===============================
app.post("/generate", async (req, res) => {
  const { role } = req.body;

  try {
    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-3.5-turbo",
        messages: [
          {
            role: "user",
            content: `Generate exactly 3 interview questions for ${role} in JSON array format like:
["question1", "question2", "question3"]`,
          },
        ],
      },
      { headers }
    );

    const text = response.data.choices[0].message.content;

    let questions;
    try {
      questions = JSON.parse(text);
    } catch {
      // fallback if not valid JSON
      questions = text
        .split("\n")
        .map((q) => q.replace(/^\d+[\).\-\s]*/, "").trim())
        .filter(Boolean)
        .slice(0, 3);
    }

    res.json({ questions });
  } catch (error) {
    console.log("ERROR (generate):", error.response?.data || error.message);
    res.status(500).send("Error generating questions");
  }
});

// ===============================
// ✅ EVALUATE ANSWER
// ===============================
app.post("/evaluate", async (req, res) => {
  const { answer } = req.body;

  try {
    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-3.5-turbo",
        messages: [
          {
            role: "user",
            content: `Evaluate this answer:
${answer}

Give:
- Score out of 10
- Feedback
- Improved answer`,
          },
        ],
      },
      { headers }
    );

    const text = response.data.choices[0].message.content;
    res.json({ text });
  } catch (error) {
    console.log("ERROR (evaluate):", error.response?.data || error.message);
    res.status(500).send("Error evaluating answer");
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});