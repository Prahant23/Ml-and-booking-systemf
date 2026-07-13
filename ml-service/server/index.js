import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import Groq from "groq-sdk";




const app = express();
app.use(cors());
app.use(express.json());

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

app.get("/", (req, res) => {
  res.send("Server running 🚀");
});

app.post("/chat", async (req, res) => {
  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content:
            "You are SastoParts AI assistant. Help users find vehicle spare parts in Nepal.",
        },
        {
          role: "user",
          content: req.body.message,
        },
      ],
    });

    res.json({
      reply: completion.choices[0].message.content,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Groq failed" });
  }
});

app.listen(5000, () => {
  console.log("Server running on 5000");
});