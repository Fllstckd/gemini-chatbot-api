
const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// This array will store the conversation history
const chatHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Append user message to the chatbox and clear the input
  appendMessage('user', userMessage);
  input.value = '';

  // Add the user message to the chat history
  chatHistory.push({ role: 'user', parts: [{ text: userMessage }] });

  // Show a "thinking" message from the bot
  const botThinkingMsg = appendMessage('bot', 'Gemini is thinking...');

  try {
    // Send the entire chat history to the backend API
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ history: chatHistory }),
    });

    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    const data = await response.json();
    const botResponse = data.response;

    // Update the "thinking" message with the actual bot response
    botThinkingMsg.textContent = botResponse;

    // Add the bot response to the chat history
    chatHistory.push({ role: 'model', parts: [{ text: botResponse }] });

    // Scroll to the bottom of the chat box
    chatBox.scrollTop = chatBox.scrollHeight;

  } catch (error) {
    console.error('Error:', error);
    botThinkingMsg.textContent = 'Sorry, something went wrong. Please try again.';
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}
