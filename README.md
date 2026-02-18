# WhatsApp CRM Backend (Lightweight)

This is a lightweight version of the WhatsApp CRM Backend that works on shared hosting and free cloud platforms.

## 🌟 Features

- ✅ **No Puppeteer Required** - Works on shared hosting
- ✅ **JSON Data Storage** - No database needed
- ✅ **REST API** - Full CRUD operations
- ✅ **Socket.io** - Real-time updates
- ✅ **Auto-Reply** - Automatic responses
- ✅ **Contact Management** - Full contact system
- ✅ **Message History** - Store all conversations

## 🚀 Quick Deploy

### Option 1: Railway.app (Recommended - FREE)

1. **Fork/Upload to GitHub**
```bash
cd whatsapp-backend-light
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/whatsapp-crm-backend.git
git push -u origin main
```

2. **Deploy on Railway**
- Go to [railway.app](https://railway.app)
- Click "New Project" → "Deploy from GitHub repo"
- Select your repository
- Click "Deploy"
- Done! 🎉

3. **Get your URL**
```
https://your-project.up.railway.app
```

---

### Option 2: Render.com (FREE)

1. **Push to GitHub** (same as above)

2. **Create Web Service**
- Go to [render.com](https://render.com)
- "New" → "Web Service"
- Connect your GitHub repo

3. **Settings:**
```
Name: whatsapp-crm
Runtime: Node
Build Command: npm install
Start Command: node server.js
```

4. **Deploy!**

---

### Option 3: Hostinger (Business Plan)

**Note:** Hostinger Business Plan supports Node.js apps!

1. **Upload files via File Manager**
   - Go to Hostinger Panel → File Manager
   - Upload all files to `public_html/` or subdomain folder

2. **Setup Node.js**
   - Go to "Advanced" → "Node.js"
   - Select Node.js version 18+
   - Application root: your folder path
   - Application startup file: `server.js`

3. **Start the app**

---

## 📡 API Endpoints

### Health Check
```
GET /api/health
```

### Contacts
```
GET    /api/contacts          - Get all contacts
GET    /api/contacts/:id      - Get single contact
POST   /api/contacts          - Add new contact
PUT    /api/contacts/:id      - Update contact
DELETE /api/contacts/:id      - Delete contact
```

### Messages
```
GET  /api/messages/:contactId - Get messages for contact
POST /api/send-message        - Send message
```

### Auto-Replies
```
GET    /api/auto-replies      - Get all auto-replies
POST   /api/auto-replies      - Add auto-reply
PUT    /api/auto-replies/:id  - Update auto-reply
DELETE /api/auto-replies/:id  - Delete auto-reply
```

### Stats
```
GET /api/stats - Get dashboard stats
```

---

## 🔌 Frontend Integration

### Update API URL in your React app:

```javascript
// src/api.js
const API_URL = 'https://your-backend.up.railway.app'; // Your backend URL

export const getContacts = async () => {
  const res = await fetch(`${API_URL}/api/contacts`);
  return res.json();
};

export const sendMessage = async (phone, message, contactId) => {
  const res = await fetch(`${API_URL}/api/send-message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, message, contactId })
  });
  return res.json();
};
```

### Socket.io for real-time:

```javascript
import { io } from 'socket.io-client';

const socket = io('https://your-backend.up.railway.app');

socket.on('new_message', (msg) => {
  console.log('New message:', msg);
});
```

---

## 📁 Project Structure

```
whatsapp-backend-light/
├── server.js          # Main server file
├── package.json       # Dependencies
├── public/
│   └── index.html     # Status page
└── data/              # Auto-created JSON files
    ├── contacts.json
    ├── messages.json
    ├── autoReplies.json
    └── session.json
```

---

## ⚠️ Important Notes

1. **This is a DEMO version** - Real WhatsApp connection requires VPS with Puppeteer
2. **Messages are simulated** - Stored locally, not sent to real WhatsApp
3. **For production** - Upgrade to VPS for full WhatsApp Web.js features

---

## 🆓 Free Tier Limits

| Platform | Limit |
|----------|-------|
| Railway | 500 hours/month (~21 days) |
| Render | 750 hours/month (~31 days) |
| Fly.io | $5 credit/month |

**Tip:** Use Railway + Render together for 24/7 uptime!

---

Made with ❤️ by Royal Digital Vault
