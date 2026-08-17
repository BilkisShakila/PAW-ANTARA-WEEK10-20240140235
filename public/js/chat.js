document.addEventListener('DOMContentLoaded', () => {
  const chatMessages = document.getElementById('chat-messages');
  const chatForm = document.getElementById('chat-form');
  const messageInput = document.getElementById('message-input');
  const sendBtn = document.getElementById('send-btn');
  const charCount = document.getElementById('char-count');
  const saveHistoryToggle = document.getElementById('save-history-toggle');
  const clearHistoryBtn = document.getElementById('clear-history-btn');
  const welcomeTime = document.getElementById('welcome-time');

  // Set welcome message time to current time
  const now = new Date();
  welcomeTime.textContent = formatTime(now);

  // Auto-resize textarea
  messageInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight - 16) + 'px';
    charCount.textContent = `${this.value.length}/500`;
  });

  // Load preferences
  const localSavePref = localStorage.getItem('saveChatHistory');
  if (localSavePref !== null) {
    saveHistoryToggle.checked = localSavePref === 'true';
  } else {
    // Default to true to encourage saving history
    saveHistoryToggle.checked = true;
    localStorage.setItem('saveChatHistory', 'true');
  }

  // Handle preference changes
  saveHistoryToggle.addEventListener('change', (e) => {
    localStorage.setItem('saveChatHistory', e.target.checked);
    showToast(e.target.checked ? 'Riwayat chat akan disimpan' : 'Penyimpanan riwayat chat dinonaktifkan');
  });

  // Load existing history
  loadHistory();

  // Handle Form Submit
  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = messageInput.value.trim();
    if (!text) return;

    // Reset input
    messageInput.value = '';
    messageInput.style.height = 'auto';
    charCount.textContent = '0/500';

    // Append User Message to UI
    appendMessage('user', text);

    // Show Typing Indicator
    const typingIndicator = appendTypingIndicator();
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Prepare API Request
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          saveHistory: saveHistoryToggle.checked
        })
      });

      const result = await response.json();

      // Remove Typing Indicator
      removeTypingIndicator(typingIndicator);

      if (result.success) {
        // Append Bot Reply with typing effect
        appendMessage('bot', result.data.reply, true);
      } else {
        appendMessage('bot', `⚠️ Error: ${result.message || 'Gagal menghubungi server'}`);
      }
    } catch (err) {
      console.error(err);
      removeTypingIndicator(typingIndicator);
      appendMessage('bot', '⚠️ Error: Gagal terhubung ke server.');
    }
  });

  // Handle Clear History
  clearHistoryBtn.addEventListener('click', async () => {
    if (!confirm('Apakah Anda yakin ingin menghapus semua riwayat percakapan?')) {
      return;
    }

    try {
      const response = await fetch('/api/chat/history', {
        method: 'DELETE'
      });

      const result = await response.json();

      if (result.success) {
        // Clear all except welcome message
        const welcomeMessage = document.querySelector('.welcome-card').outerHTML;
        chatMessages.innerHTML = welcomeMessage;
        
        // Reconnect welcome time element reference
        const newWelcomeTime = document.getElementById('welcome-time');
        if (newWelcomeTime) {
          newWelcomeTime.textContent = formatTime(new Date());
        }

        showToast('Riwayat percakapan berhasil dihapus');
      } else {
        showToast('Gagal menghapus riwayat');
      }
    } catch (err) {
      console.error(err);
      showToast('Gagal menghapus riwayat');
    }
  });

  // Load History from DB
  async function loadHistory() {
    try {
      const response = await fetch('/api/chat/history');
      const result = await response.json();

      if (result.success && result.data && result.data.length > 0) {
        // If there is history in database, force toggle on because they had saved history
        saveHistoryToggle.checked = true;
        localStorage.setItem('saveChatHistory', 'true');

        result.data.forEach(chat => {
          appendMessage(chat.sender, chat.message, false, new Date(chat.createdAt));
        });
        chatMessages.scrollTop = chatMessages.scrollHeight;
      }
    } catch (err) {
      console.error('Failed to load chat history:', err);
    }
  }

  // Helper: Append Message to screen
  function appendMessage(sender, text, animate = false, timestamp = new Date()) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}-message`;

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';

    // Basic formatting: replace newlines with br, format lists or bold text slightly
    const formattedText = formatMsgText(text);
    contentDiv.innerHTML = formattedText;

    const timeSpan = document.createElement('span');
    timeSpan.className = 'message-time';
    timeSpan.textContent = formatTime(timestamp);

    msgDiv.appendChild(contentDiv);
    msgDiv.appendChild(timeSpan);
    chatMessages.appendChild(msgDiv);

    if (animate) {
      // Smooth typing effect for bot response
      if (sender === 'bot') {
        simulateTyping(contentDiv, text);
      }
    }

    chatMessages.scrollTop = chatMessages.scrollHeight;
    return msgDiv;
  }

  // Helper: Typing Indicator
  function appendTypingIndicator() {
    const indicatorDiv = document.createElement('div');
    indicatorDiv.className = 'message bot-message typing-indicator-container';
    indicatorDiv.innerHTML = `
      <div class="message-content">
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    `;
    chatMessages.appendChild(indicatorDiv);
    return indicatorDiv;
  }

  function removeTypingIndicator(element) {
    if (element && element.parentNode) {
      element.parentNode.removeChild(element);
    }
  }

  // Helper: Format text output (convert markdown-like to HTML)
  function formatMsgText(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
  }

  // Helper: Simulate typing effect for premium feel
  function simulateTyping(element, rawText) {
    const formattedText = formatMsgText(rawText);
    element.innerHTML = '';
    
    // We split by tags to type text but apply tags instantly
    let index = 0;
    let currentHTML = '';
    
    // Simple parser to handle typing animation with HTML characters
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = formattedText;
    
    // Create text node array or element array to type
    const nodes = Array.from(tempDiv.childNodes);
    let nodeIndex = 0;
    
    function typeNode() {
      if (nodeIndex >= nodes.length) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return;
      }
      
      const node = nodes[nodeIndex];
      if (node.nodeType === Node.TEXT_NODE) {
        let textIndex = 0;
        const textSpan = document.createElement('span');
        element.appendChild(textSpan);
        
        function typeTextChar() {
          if (textIndex < node.textContent.length) {
            textSpan.textContent += node.textContent.charAt(textIndex);
            textIndex++;
            chatMessages.scrollTop = chatMessages.scrollHeight;
            setTimeout(typeTextChar, 10);
          } else {
            nodeIndex++;
            typeNode();
          }
        }
        typeTextChar();
      } else {
        // Element node like <br> or <strong>
        element.appendChild(node.cloneNode(true));
        nodeIndex++;
        chatMessages.scrollTop = chatMessages.scrollHeight;
        setTimeout(typeNode, 15);
      }
    }
    
    typeNode();
  }

  // Helper: Format Time to HH:MM
  function formatTime(date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  // Helper: Toast Notifications
  function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }
});
