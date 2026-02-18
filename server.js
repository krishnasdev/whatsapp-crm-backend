const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs-extra');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Data storage paths
const DATA_DIR = path.join(__dirname, 'data');
const CONTACTS_FILE = path.join(DATA_DIR, 'contacts.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');
const AUTO_REPLIES_FILE = path.join(DATA_DIR, 'autoReplies.json');
const SESSION_FILE = path.join(DATA_DIR, 'session.json');

// Ensure data directory exists
fs.ensureDirSync(DATA_DIR);

// Initialize data files if they don't exist
if (!fs.existsSync(CONTACTS_FILE)) {
  fs.writeJsonSync(CONTACTS_FILE, [
    {
      id: '1',
      name: 'Royal Digital Vault',
      phone: '918887077027',
      status: 'online',
      labels: ['Owner', 'VIP'],
      notes: 'Main owner - Royal Digital Vault',
      isFavorite: true,
      whatsappId: '918887077027@c.us'
    },
    {
      id: '2',
      name: 'Rahul Sharma',
      phone: '919876543210',
      status: 'online',
      labels: ['Customer', 'VIP'],
      notes: 'Interested in premium plan',
      isFavorite: true,
      whatsappId: '919876543210@c.us'
    }
  ]);
}
if (!fs.existsSync(MESSAGES_FILE)) {
  fs.writeJsonSync(MESSAGES_FILE, [
    {
      id: '1',
      contactId: '1',
      content: 'Welcome to Royal Digital Vault CRM! 🎉',
      timestamp: new Date(Date.now() - 86400000),
      type: 'text',
      sender: 'me',
      status: 'read'
    },
    {
      id: '2',
      contactId: '1',
      content: 'Thank you! Excited to use this CRM.',
      timestamp: new Date(Date.now() - 85000000),
      type: 'text',
      sender: 'contact',
      status: 'read'
    }
  ]);
}
if (!fs.existsSync(AUTO_REPLIES_FILE)) {
  fs.writeJsonSync(AUTO_REPLIES_FILE, [
    { id: '1', trigger: 'hello', response: 'Hello! 👋 Welcome! How can I help you today?', isActive: true },
    { id: '2', trigger: 'price', response: 'Thank you for your interest! 💰 Please let me know what service you need.', isActive: true },
    { id: '3', trigger: 'help', response: 'I\'m here to help! 🙌 Please describe your issue.', isActive: true },
    { id: '4', trigger: 'hours', response: 'Our hours: Mon-Fri 9AM-6PM, Sat 10AM-4PM 🕐', isActive: true },
    { id: '5', trigger: 'thank', response: 'You\'re welcome! 😊 Have a great day!', isActive: true }
  ]);
}
if (!fs.existsSync(SESSION_FILE)) {
  fs.writeJsonSync(SESSION_FILE, { connected: false, qrCode: null });
}

// Session state
let session = fs.readJsonSync(SESSION_FILE);

// ==================== API ROUTES ====================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    whatsapp: session.connected ? 'connected' : 'disconnected',
    isReady: session.connected,
    message: 'WhatsApp CRM Backend (Lightweight Mode)'
  });
});

// Get QR Code (Mock for demo)
app.get('/api/qr', (req, res) => {
  if (session.connected) {
    res.json({ message: 'Already connected', status: 'connected' });
  } else {
    // Generate a mock QR code message
    res.json({ 
      message: 'WhatsApp Web integration requires VPS. Use manual mode or upgrade.',
      status: 'manual_mode',
      info: 'This lightweight backend works without WhatsApp connection for demo/testing.'
    });
  }
});

// Get WhatsApp Status
app.get('/api/status', (req, res) => {
  res.json({ 
    status: session.connected ? 'connected' : 'manual_mode', 
    isReady: true,
    qrAvailable: false,
    mode: 'lightweight',
    message: 'Running in demo mode. Connect real WhatsApp via VPS for full features.'
  });
});

// ==================== CONTACTS API ====================

// Get all contacts
app.get('/api/contacts', async (req, res) => {
  try {
    const contacts = await fs.readJson(CONTACTS_FILE);
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single contact
app.get('/api/contacts/:id', async (req, res) => {
  try {
    const contacts = await fs.readJson(CONTACTS_FILE);
    const contact = contacts.find(c => c.id === req.params.id);
    if (!contact) return res.status(404).json({ error: 'Contact not found' });
    res.json(contact);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update contact
app.put('/api/contacts/:id', async (req, res) => {
  try {
    const contacts = await fs.readJson(CONTACTS_FILE);
    const index = contacts.findIndex(c => c.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Contact not found' });
    
    contacts[index] = { ...contacts[index], ...req.body };
    await fs.writeJson(CONTACTS_FILE, contacts);
    io.emit('contact_updated', contacts[index]);
    res.json(contacts[index]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add new contact
app.post('/api/contacts', async (req, res) => {
  try {
    const contacts = await fs.readJson(CONTACTS_FILE);
    const newContact = {
      id: uuidv4(),
      name: req.body.name,
      phone: req.body.phone,
      status: 'offline',
      lastSeen: 'Just now',
      labels: req.body.labels || [],
      notes: req.body.notes || '',
      isFavorite: false,
      whatsappId: `${req.body.phone}@c.us`
    };
    contacts.push(newContact);
    await fs.writeJson(CONTACTS_FILE, contacts);
    io.emit('new_contact', newContact);
    res.json(newContact);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete contact
app.delete('/api/contacts/:id', async (req, res) => {
  try {
    const contacts = await fs.readJson(CONTACTS_FILE);
    const filtered = contacts.filter(c => c.id !== req.params.id);
    await fs.writeJson(CONTACTS_FILE, filtered);
    io.emit('contact_deleted', req.params.id);
    res.json({ message: 'Contact deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== MESSAGES API ====================

// Get all messages
app.get('/api/messages', async (req, res) => {
  try {
    const messages = await fs.readJson(MESSAGES_FILE);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get messages for a contact
app.get('/api/messages/:contactId', async (req, res) => {
  try {
    const messages = await fs.readJson(MESSAGES_FILE);
    const contactMessages = messages.filter(m => m.contactId === req.params.contactId);
    res.json(contactMessages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send message (Simulated)
app.post('/api/send-message', async (req, res) => {
  try {
    const { phone, message, contactId } = req.body;
    
    if (!phone || !message) {
      return res.status(400).json({ error: 'Phone and message are required' });
    }

    // Save sent message
    const messages = await fs.readJson(MESSAGES_FILE);
    const contacts = await fs.readJson(CONTACTS_FILE);
    const contact = contacts.find(c => c.id === contactId || c.phone === phone.replace(/\D/g, ''));

    const newMessage = {
      id: uuidv4(),
      contactId: contact?.id || contactId,
      content: message,
      timestamp: new Date(),
      type: 'text',
      sender: 'me',
      status: 'sent',
      to: phone,
      simulated: true
    };

    messages.push(newMessage);
    await fs.writeJson(MESSAGES_FILE, messages);
    
    io.emit('new_message', newMessage);
    
    // Simulate auto-reply after 2 seconds
    const autoReplies = await fs.readJson(AUTO_REPLIES_FILE);
    const lowerMessage = message.toLowerCase();
    const matchedReply = autoReplies.find(
      reply => reply.isActive && lowerMessage.includes(reply.trigger.toLowerCase())
    );

    if (matchedReply) {
      setTimeout(async () => {
        const autoReplyMsg = {
          id: uuidv4(),
          contactId: contact?.id || contactId,
          content: matchedReply.response,
          timestamp: new Date(),
          type: 'text',
          sender: 'contact',
          status: 'delivered',
          isAutoReply: true,
          trigger: matchedReply.trigger
        };
        
        messages.push(autoReplyMsg);
        await fs.writeJson(MESSAGES_FILE, messages);
        io.emit('new_message', autoReplyMsg);
        io.emit('auto_reply_sent', { trigger: matchedReply.trigger, response: matchedReply.response });
      }, 2000);
    }
    
    res.json({ 
      success: true, 
      message: newMessage,
      note: 'Message saved. Real WhatsApp sending requires VPS with Puppeteer.'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== AUTO-REPLY API ====================

// Get all auto-replies
app.get('/api/auto-replies', async (req, res) => {
  try {
    const autoReplies = await fs.readJson(AUTO_REPLIES_FILE);
    res.json(autoReplies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add auto-reply
app.post('/api/auto-replies', async (req, res) => {
  try {
    const { trigger, response } = req.body;
    if (!trigger || !response) {
      return res.status(400).json({ error: 'Trigger and response are required' });
    }

    const autoReplies = await fs.readJson(AUTO_REPLIES_FILE);
    const newReply = {
      id: uuidv4(),
      trigger,
      response,
      isActive: true
    };
    autoReplies.push(newReply);
    await fs.writeJson(AUTO_REPLIES_FILE, autoReplies);
    res.json(newReply);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update auto-reply
app.put('/api/auto-replies/:id', async (req, res) => {
  try {
    const autoReplies = await fs.readJson(AUTO_REPLIES_FILE);
    const index = autoReplies.findIndex(ar => ar.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Auto-reply not found' });
    
    autoReplies[index] = { ...autoReplies[index], ...req.body };
    await fs.writeJson(AUTO_REPLIES_FILE, autoReplies);
    res.json(autoReplies[index]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete auto-reply
app.delete('/api/auto-replies/:id', async (req, res) => {
  try {
    const autoReplies = await fs.readJson(AUTO_REPLIES_FILE);
    const filtered = autoReplies.filter(ar => ar.id !== req.params.id);
    await fs.writeJson(AUTO_REPLIES_FILE, filtered);
    res.json({ message: 'Auto-reply deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== STATS API ====================

// Get dashboard stats
app.get('/api/stats', async (req, res) => {
  try {
    const contacts = await fs.readJson(CONTACTS_FILE);
    const messages = await fs.readJson(MESSAGES_FILE);
    
    res.json({
      totalContacts: contacts.length,
      totalMessages: messages.length,
      onlineContacts: contacts.filter(c => c.status === 'online').length,
      favoriteContacts: contacts.filter(c => c.isFavorite).length,
      recentMessages: messages.slice(-10)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Socket.io connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.emit('status', session.connected ? 'connected' : 'manual_mode');
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Start server
server.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════╗
║         WhatsApp CRM Backend (Lightweight)             ║
║                                                        ║
║  Server running on: http://localhost:${PORT}            ║
║                                                        ║
║  Mode: DEMO/MANUAL (No real WhatsApp connection)       ║
║                                                        ║
║  For real WhatsApp: Use VPS with Puppeteer             ║
║                                                        ║
╚════════════════════════════════════════════════════════╝
  `);
});

module.exports = { app, server, io };
