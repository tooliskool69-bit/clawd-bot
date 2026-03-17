import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

const conversations = new Map();

app.get("/", (req, res) => {
  res.send("Claude Chatbot ready! POST to /chat");
});

app.post("/chat", async (req, res) => {
  try {
    const { message, userId = "sam" } = req.body;
    if (!message) return res.status(400).json({ error: "No message" });

    if (!conversations.has(userId)) conversations.set(userId, []);
    const history = conversations.get(userId);
    history.push({ role: "user", content: message });

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.CLAUDE_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 800,
        messages: history.slice(-10)
      })
    });

    const data = await response.json();
    const reply = data.content?.[0]?.text || "No reply";

    history.push({ role: "assistant", content: reply });

    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on port ${PORT}`));
