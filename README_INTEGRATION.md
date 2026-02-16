# Avatar Creator - Backend Integration

This project integrates a custom avatar selection system with your backend, similar to Ready Player Me.

## Architecture

### Frontend (React + Vite)
- Avatar selection UI with 3D previews
- Zustand state management
- API integration with Axios

### Backend (Express.js)
- RESTful API for avatar CRUD operations
- MongoDB integration (optional)
- Similar structure to Ready Player Me implementation

## Setup Instructions

### 1. Install Dependencies

#### Frontend
```bash
npm install
```

#### Backend
```bash
cd server
npm install
```

### 2. Environment Configuration

Update `.env` file in the project root:

```env
# Backend API URL
VITE_API_URL=http://localhost:5000/api

# Lobby URL (where user is redirected after avatar creation)
VITE_LOBBY_URL=http://localhost:3000/lobby

# Server Configuration
PORT=5000
NODE_ENV=development

# Database (if using MongoDB)
MONGODB_URI=mongodb://localhost:27017/avatar_db
```

### 3. Database Setup (Optional)

If using MongoDB with your existing backend:

```javascript
// In server/index.js, add:
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));
```

## Integration with Existing Backend

### Option 1: Standalone Server
Run the avatar backend separately:

```bash
cd server
npm run dev
```

### Option 2: Integrate with Existing Backend

Copy the following to your existing backend:

1. **Routes** - `server/routes/avatarRoutes.js`
2. **Controller** - `server/controllers/avatarController.js`
3. **Service** - `server/services/avatarService.js`
4. **Model** - `server/models/Avatar.js`

Then in your main backend app:

```javascript
// Import avatar routes
const avatarRoutes = require('./routes/avatarRoutes');

// Use routes
app.use('/api', avatarRoutes);
```

## API Endpoints

### Create Avatar
```http
POST /api/avatar
Content-Type: application/json

{
  "adUserId": "user-123",
  "avatar": "male1",
  "avatarUrl": "https://models.readyplayer.me/...",
  "gender": "male"
}
```

### Update Avatar
```http
PUT /api/avatar/:adUserId
Content-Type: application/json

{
  "avatar": "male2",
  "avatarUrl": "https://models.readyplayer.me/...",
  "gender": "male"
}
```

### Get Avatar
```http
GET /api/avatar/:adUserId
```

### Delete Avatar
```http
DELETE /api/avatar/:adUserId
```

## Navigation Flow

### 1. Navigate to Avatar Creator
From your app, navigate users to the avatar creator:

```javascript
// Redirect to avatar creator
window.location.href = `/create-avatar?userId=${adUserId}`;
```

### 2. Avatar Selection
User selects an avatar from the UI

### 3. Save & Proceed
When user clicks "Proceed with Avatar":
- Avatar data is saved to backend
- User is redirected to lobby with avatar info

### 4. Load Avatar in Lobby
In your lobby, retrieve the avatar:

```javascript
// Get userId from URL params
const urlParams = new URLSearchParams(window.location.search);
const userId = urlParams.get('userId');
const avatarType = urlParams.get('avatar');

// Fetch full avatar data
const response = await fetch(`/api/avatar/${userId}`);
const avatarData = await response.json();

// Load the avatar GLB model
const avatarUrl = avatarData.data.avatarUrl;
// Use Three.js GLTFLoader to load the model
```

## Comparison with Ready Player Me

### Ready Player Me Flow
1. Create RPM user → Get RPM ID
2. Store RPM ID in database
3. User customizes avatar in RPM iframe
4. Get avatar GLB URL from RPM
5. Load in lobby

### This System Flow
1. User navigates to avatar creator
2. Select from pre-made avatars
3. Save selection to database
4. Avatar GLB URL stored
5. Load in lobby

## Running the Application

### Development

Terminal 1 - Frontend:
```bash
npm run dev
```

Terminal 2 - Backend:
```bash
cd server
npm run dev
```

### Production

Build frontend:
```bash
npm run build
```

Serve frontend build + backend:
```bash
npm run preview  # Frontend
cd server && npm start  # Backend
```

## Database Schema

### Avatar Model
```javascript
{
  userId: String,        // AD User ID (unique)
  avatarType: String,    // 'male1', 'male2', etc.
  avatarUrl: String,     // GLB model URL
  gender: String,        // 'male' or 'female'
  isActive: Boolean,     // Active status
  createdAt: Date,       // Creation timestamp
  updatedAt: Date        // Update timestamp
}
```

## Integration Checklist

- [ ] Install frontend dependencies (`npm install`)
- [ ] Install backend dependencies (`cd server && npm install`)
- [ ] Update `.env` with correct URLs
- [ ] Configure database connection (if using MongoDB)
- [ ] Integrate routes with existing backend (or run standalone)
- [ ] Update lobby URL in `.env`
- [ ] Test avatar creation flow
- [ ] Test avatar loading in lobby
- [ ] Configure authentication middleware (if needed)

## Customization

### Add More Avatars
Edit `src/lib/assets.ts`:

```typescript
export const AVATARS = {
  male1: {
    url: 'https://your-avatar-url.glb',
    gender: 'male' as const,
    label: 'Male Avatar 1',
  },
  // Add more...
};
```

### Styling
- Tailwind CSS classes in components
- Update colors in `tailwind.config.js`

## Troubleshooting

### CORS Issues
Add your frontend URL to backend CORS config:

```javascript
// server/index.js
app.use(cors({
  origin: 'http://localhost:5173'  // Your frontend URL
}));
```

### Avatar Not Loading
- Check GLB URL is accessible
- Verify CORS headers on GLB hosting
- Check browser console for errors

### Database Connection
- Ensure MongoDB is running
- Check connection string in `.env`
- Verify network connectivity

## Support

For issues or questions, check the console logs and network tab in browser developer tools.
