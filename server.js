const express = require("express");
const app = express();
const PORT = 3000;

app.use(express.static("public"));
app.use(express.json()); // allow JSON body for POST

let messages = []; // store chat messages
let waitingClients = []; // store long-polling clients
let id = 0;

// ✅ Long Polling Endpoint – like YouTube Live Chat API
app.get("/live-chat", (req, res) => {
  const lastId = parseInt(req.query.lastId || 0);

  // Check if there are new messages since last seen ID
  const newMessages = messages.filter((msg) => msg.id > lastId);

  if (newMessages.length > 0) {
    // Send immediately if there are new messages
    res.json({ messages: newMessages });
  } else {
    // Otherwise hold the request until a new message is sent
    waitingClients.push({ res, lastId });
  }
});

// ✅ Send Message Endpoint (mimics user sending chat)
app.post("/send", (req, res) => {
  const { text, user } = req.body;
  const msg = {
    id: ++id,
    user: user || "Anonymous",
    text,
    time: new Date().toLocaleTimeString(),
  };
  messages.push(msg);

  // Keep only last 20 messages (like YouTube trims old ones)
  if (messages.length > 20) messages.shift();

  // Notify all waiting long-polling clients
  waitingClients.forEach((client) => {
    client.res.json({ messages: [msg] });
  });
  waitingClients = []; // clear waiting clients

  console.log("New Chat:", msg);
  res.json({ success: true });
});

app.listen(PORT, () =>
  console.log(`🚀 YouTube-like Chat running at http://localhost:${PORT}`)
);
