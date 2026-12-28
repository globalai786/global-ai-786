
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname + "/global_ai_starter"));

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("GEMINI API KEY MISSING");
}

const genAI = new GoogleGenerativeAI(apiKey || "");

app.post("/chat", async (req, res) => {
  try {
    if (!apiKey) {
      throw new Error("API key is missing in .env file");
    }

    const model = genAI.getGenerativeModel({
    model: "gemini-3.5-flash-lite"
    });

    const result = await model.generateContent(req.body.message);

    res.json({
      reply: result.response.text()
    });

  } catch (error) {
    console.error("GEMINI ERROR:", error.message);

    res.status(500).json({
      error: error.message
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`GLOBAL AI server running on port ${PORT}`);
});
