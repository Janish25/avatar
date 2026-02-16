# Integration with Your Main App

## Quick Setup

### 1. Deploy Avatar Creator App

Deploy this project to get a URL like:
- `https://your-avatar-api.herokuapp.com/api`
- `https://your-avatar-api.railway.app/api`

### 2. Add to Your Main App's .env

```env
# Replace Ready Player Me with Custom Avatar Creator
AVATAR_CREATOR_API=https://your-deployed-avatar-api.com/api

# Optional: Keep both for backward compatibility
RPM_API_KEY=your-rpm-key
RPM_APP_ID=your-rpm-app-id
```

### 3. Copy Service File

Copy `server/examples/customAvatarService.js` to your main app:

```
your-main-app/
  services/
    customAvatarService.js  ← Copy this file
```

### 4. Update User Controller

Replace Ready Player Me calls with custom avatar service:

**BEFORE (Ready Player Me):**
```javascript
const { CreateRPMUser } = require('../services/readyPlayerMeService');

// In createUser function:
const rpmId = await CreateRPMUser();
await userServices.createUser({
    ...sanitizedRequestBody,
    rpmId,
});
```

**AFTER (Custom Avatar Creator):**
```javascript
const { CreateAvatarUser } = require('../services/customAvatarService');

// In createUser function:
const avatarId = await CreateAvatarUser(
    sanitizedRequestBody.adUserId,
    {
        avatar: sanitizedRequestBody.avatar,      // e.g., 'male1'
        avatarUrl: sanitizedRequestBody.avatarUrl, // GLB URL
        gender: sanitizedRequestBody.gender        // 'male' or 'female'
    }
);

await userServices.createUser({
    ...sanitizedRequestBody,
    avatarId,
});
```

---

## Complete Controller Example

```javascript
const { CreateAvatarUser, GetAvatarByUserId, UpdateAvatar } = require('../services/customAvatarService');

exports.createUser = async (req, res, next) => {
    try {
        const sanitizedRequestBody = xssSanitizationHandler(req.body);
        
        if (!uuidChecker(req.body.adUserId)) {
            return res.status(400).json(
                MessageBuilder(null, true, "Invalid User Id. Please provide a valid UUID.")
            );
        }

        const existingUser = await userServices.findUserByAdUserId(
            sanitizedRequestBody.adUserId
        );
        if (existingUser) {
            logger.error("Avatar already exists");
            return res.status(400).json(
                MessageBuilder(null, true, "Avatar already exists")
            );
        }

        // Create avatar in custom avatar creator
        const avatarId = await CreateAvatarUser(
            sanitizedRequestBody.adUserId,
            {
                avatar: sanitizedRequestBody.avatar || 'male1',
                avatarUrl: sanitizedRequestBody.avatarUrl || 'https://models.readyplayer.me/657af58f55e4a634b7e76bcd.glb',
                gender: sanitizedRequestBody.gender || 'male'
            }
        );

        if (!avatarId) {
            logger.error("Error creating user in Custom Avatar Creator");
            return res.status(500).json(
                MessageBuilder(null, true, "Error creating avatar")
            );
        }

        await userServices.createUser({
            ...sanitizedRequestBody,
            avatarId,
        });

        res.status(201).json(
            MessageBuilder(null, false, "Avatar created successfully")
        );
        logger.info("Avatar created successfully");
    } catch (error) {
        next(error);
        logger.error("Error in creating avatar", { error });
    }
};

exports.updateUser = async (req, res, next) => {
    const adUserId = req.authInfo.oid;
    
    try {
        const sanitizedRequestBody = xssSanitizationHandler(req.body);
        const { avatar, avatarUrl, gender } = sanitizedRequestBody;

        if (!avatar || !adUserId) {
            logger.warn("Bad request: Missing required fields");
            return res.status(400).json(
                MessageBuilder(null, true, "Bad request: Missing required fields")
            );
        }

        // Update avatar via custom avatar creator API
        const success = await UpdateAvatar(adUserId, {
            avatar,
            avatarUrl,
            gender
        });

        if (success) {
            // Also update in your local database if needed
            await userServices.updateUser(adUserId, sanitizedRequestBody);
            
            res.status(200).json(
                MessageBuilder(null, false, "Avatar updated successfully")
            );
            logger.info("Avatar updated successfully");
        } else {
            res.status(404).json(
                MessageBuilder(null, false, "Avatar not found")
            );
            logger.warn(`Avatar not found for id ${adUserId}`);
        }
    } catch (error) {
        next(error);
        logger.error("Error in updating Avatar", { error, id: adUserId });
    }
};
```

---

## Navigation Flow in Your Main App

### 1. Add "Create Avatar" Button
```javascript
// In your profile or settings page
<button onClick={() => {
    const userId = getCurrentUserId();
    // Redirect to deployed avatar creator
    window.location.href = `https://your-avatar-creator.com/?userId=${userId}`;
}}>
    Create Avatar
</button>
```

### 2. Set Redirect URL

Update your deployed avatar creator's `.env`:
```env
VITE_LOBBY_URL=https://your-main-app.com/lobby
```

### 3. Handle Redirect Back

When user completes avatar creation, they're redirected to:
```
https://your-main-app.com/lobby?userId=xxx&avatar=male1
```

---

## Deployment Steps

### 1. Deploy Avatar Creator Backend
```bash
cd server
# Deploy to Railway, Heroku, or your preferred platform
```

### 2. Deploy Avatar Creator Frontend
```bash
npm run build
# Deploy dist/ folder to Vercel, Netlify, or your preferred platform
```

### 3. Update Environment Variables

**Avatar Creator App (.env):**
```env
VITE_API_URL=https://your-deployed-backend.com/api
VITE_LOBBY_URL=https://your-main-app.com/lobby
```

**Your Main App (.env):**
```env
AVATAR_CREATOR_API=https://your-deployed-backend.com/api
AVATAR_CREATOR_URL=https://your-deployed-frontend.com
```

---

## Summary

✅ **Replace this line:**
```javascript
const rpmPath = 'https://api.readyplayer.me/v1';
```

✅ **With this:**
```javascript
const avatarCreatorPath = process.env.AVATAR_CREATOR_API || 'http://localhost:5000/api';
```

✅ **Replace this function:**
```javascript
CreateRPMUser()
```

✅ **With this:**
```javascript
CreateAvatarUser(adUserId, { avatar, avatarUrl, gender })
```

That's it! 🎉
