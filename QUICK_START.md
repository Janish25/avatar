# Quick Start Guide - Avatar Integration

## 🚀 Quick Setup (5 minutes)

### Step 1: Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

### Step 2: Configure Environment

The `.env` file is already configured with default values. Update if needed:

```env
VITE_API_URL=http://localhost:5000/api
VITE_LOBBY_URL=http://localhost:3000/lobby  # Update to your lobby URL
PORT=5000
```

### Step 3: Run the Application

Open 2 terminals:

**Terminal 1 - Frontend:**
```bash
npm run dev
```

**Terminal 2 - Backend:**
```bash
cd server
npm start
```

### Step 4: Test It Out

1. Open browser: `http://localhost:5173`
2. Select an avatar
3. Click "Proceed with Avatar"
4. Avatar will be saved and you'll be redirected to lobby

---

## 🔗 Integration with Your Existing Backend

### Option A: Use as Microservice (Recommended)

Keep the avatar backend running separately on port 5000, and call it from your main app.

### Option B: Merge with Existing Backend

Copy these files to your existing backend:

```
server/
  ├── controllers/avatarController.js
  ├── services/avatarService.js
  ├── routes/avatarRoutes.js
  ├── models/Avatar.js
  └── utils/
      ├── logger.js
      └── messageBuilder.js
```

Then in your main backend:

```javascript
// app.js or index.js
const avatarRoutes = require('./routes/avatarRoutes');
app.use('/api', avatarRoutes);
```

---

## 📱 Navigation Flow

### From Your App → Avatar Creator

Add a "Create Avatar" button in your app:

```javascript
// Navigate to avatar creator with userId
const handleCreateAvatar = () => {
  const userId = getUserId(); // Get from your auth system
  window.location.href = `/create-avatar?userId=${userId}`;
};
```

### Avatar Creator → Your Lobby

Automatically handled! After user clicks "Proceed":
1. Avatar is saved to database
2. User is redirected to: `${VITE_LOBBY_URL}?userId=xxx&avatar=male1`

### Loading Avatar in Lobby

In your lobby component:

```javascript
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';

// Get params from URL
const urlParams = new URLSearchParams(window.location.search);
const userId = urlParams.get('userId');

// Fetch avatar data
const response = await fetch(`http://localhost:5000/api/avatar/${userId}`);
const { data } = await response.json();

// Load the 3D model
const loader = new GLTFLoader();
loader.load(data.avatarUrl, (gltf) => {
  scene.add(gltf.scene);
});
```

---

## 🗄️ Database Setup

### Without Database (In-Memory)
The current implementation works without a database. Data is stored in memory (lost on restart).

### With MongoDB

1. Install MongoDB locally or use MongoDB Atlas

2. Uncomment in `server/index.js`:

```javascript
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB error:', err));
```

3. Update `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/avatar_db
```

4. Install mongoose:
```bash
cd server
npm install mongoose
```

---

## 🎨 Customization

### Add More Avatars

Edit `src/lib/assets.ts`:

```typescript
export const AVATARS = {
  male1: {
    url: 'https://models.readyplayer.me/657af58f55e4a634b7e76bcd.glb',
    gender: 'male' as const,
    label: 'Male Avatar 1',
  },
  male4: {  // Add new avatar
    url: 'YOUR_GLB_URL_HERE',
    gender: 'male' as const,
    label: 'Male Avatar 4',
  },
  // ...
};
```

### Change Colors/Styling

Update Tailwind classes in:
- `src/components/ControlPanel.tsx`
- `src/components/AvatarCanvas.tsx`

---

## 🔧 Troubleshooting

### CORS Errors

If you get CORS errors, update `server/index.js`:

```javascript
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
```

### Avatar Not Saving

Check:
1. Backend server is running on port 5000
2. Check browser console for errors
3. Check backend terminal for error logs

### Can't Load 3D Model

- Ensure the GLB URL is publicly accessible
- Check if the hosting service allows CORS
- Try the URL directly in browser

---

## 📊 API Reference

### Create Avatar
```http
POST /api/avatar
{
  "adUserId": "user-123",
  "avatar": "male1",
  "avatarUrl": "https://...",
  "gender": "male"
}
```

### Get Avatar
```http
GET /api/avatar/:userId
```

### Update Avatar
```http
PUT /api/avatar/:userId
{
  "avatar": "female2",
  "avatarUrl": "https://...",
  "gender": "female"
}
```

### Delete Avatar
```http
DELETE /api/avatar/:userId
```

---

## ✅ Integration Checklist

- [ ] Install dependencies (frontend & backend)
- [ ] Update `.env` with your lobby URL
- [ ] Run both servers (frontend + backend)
- [ ] Test avatar selection
- [ ] Test "Proceed" button
- [ ] Update lobby to load avatars
- [ ] Set up database (optional)
- [ ] Add authentication (if needed)
- [ ] Deploy to production

---

## 🆘 Need Help?

Check the detailed integration guide: `README_INTEGRATION.md`

Common issues:
- Port already in use: Change PORT in `.env`
- Module not found: Run `npm install` again
- CORS errors: Update CORS config in `server/index.js`
