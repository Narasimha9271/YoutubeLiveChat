const chatBox = document.getElementById("chat-box");
let lastSeenId = 0;

function longPoll() {
  fetch(`/live-chat?lastId=${lastSeenId}`)
    .then((res) => res.json())
    .then((data) => {
      data.messages.forEach((msg) => {
        chatBox.innerHTML += `<p><strong>${msg.user}:</strong> ${msg.text} <span style="color:gray;">(${msg.time})</span></p>`;
        lastSeenId = msg.id;
        chatBox.scrollTop = chatBox.scrollHeight; // auto scroll to bottom
      });
      longPoll(); // reconnect immediately
    })
    .catch(() => setTimeout(longPoll, 2000)); // retry on error
}

// ✅ Function to send message
function sendMessage() {
  const user = document.getElementById("username").value || "Anonymous";
  const text = document.getElementById("messageInput").value.trim();

  if (!text) return alert("Please type a message!");

  fetch("/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user, text }),
  }).then(() => {
    document.getElementById("messageInput").value = ""; // clear input
  });
}

// Start long polling as soon as page loads
longPoll();
