# 🎟️ Express JWT Auth System: The Stateless Blueprint

This setup uses **JSON Web Tokens (JWT)** for authentication. Unlike sessions, the server does not store user data in memory; it issues a "wristband" (token) that the client must present with every request.

## 📂 Project Structure
```text
├── app.js                # Entry point: NO session config needed
├── controllers/
│   └── authController.js # Handles the { token } response
├── services/
│   └── authService.js    # Logic: Verifies pass & "Mints" the JWT
├── models/
│   └── authModel.js      # Raw DB queries (find/create user)
├── middleware/
│   └── authMiddleware.js # Manual JWT verification (The Wristband Check)
└── routes/
    └── authRouter.js     # Route protection via custom middleware
```

---

## 🛠️ Step 1: The "Minting" Service (`authService.js`)
**Goal:** Verify credentials and generate the token using the `jsonwebtoken` library.

```javascript
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const loginUser = async (username, password) => {
  const user = await authModel.findUserByUsername(username);
  if (!user) return { error: "User not found" };

  const match = await bcrypt.compare(password, user.password);
  if (!match) return { error: "Invalid credentials" };

  // Generate the Token (The Wristband)
  const token = jwt.sign(
    { id: user.id, role: user.role }, // Payload
    process.env.JWT_SECRET,           // Secret Key
    { expiresIn: '1h' }               // Expiration
  );

  return { token, user: { username: user.username, role: user.role } };
};
```

---

## 🚦 Step 2: The Verification Middleware (`authMiddleware.js`)
**Goal:** Manually intercept requests and check the `Authorization` header.

```javascript
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  // 1. Get token from header (Format: "Bearer <token>")
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: "Access Denied: No Token" });

  // 2. Mathematically verify the token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Pass user data to the next function
    next();
  } catch (err) {
    res.status(403).json({ message: "Invalid or Expired Token" });
  }
};
```

---

## 🕹️ Step 3: The Controller (`authController.js`)
**Goal:** Supply the token to the frontend.

```javascript
exports.logInUser = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const result = await authService.loginUser(username, password);

    if (result.error) return res.status(401).json(result);

    // Send the token to the client. The client must save this!
    res.json(result); 
  } catch (err) {
    next(err);
  }
};
```

---

## 🚪 Step 4: Logout (The Stateless Way)
In JWT, the server **cannot** destroy a token once it's issued. Logout is handled by the **Frontend**.
* **Frontend Action:** `localStorage.removeItem('token')`.
* **Backend Action:** Just send a success message.

```javascript
exports.logOutUser = (req, res) => {
  res.json({ message: "Client should now delete the token." });
};
```

---

## 📍 Step 5: Route Protection (`authRouter.js`)
Apply the `verifyToken` middleware to any route that needs protection.

```javascript
const { verifyToken } = require('../middleware/authMiddleware');

// Public
router.post('/login', authController.logInUser);

// Protected (Needs the wristband)
router.get('/dashboard', verifyToken, (req, res) => {
  res.json({ message: `Welcome User ${req.user.id}` });
});
```

---

## 📝 Critical Differences for Future Me
1.  **No `express-session`:** You don't need it. JWT is stateless.
2.  **No `passport.session()`:** You only use `passport.initialize()` if using passport-specific strategies, otherwise, it's optional.
3.  **Headers:** On the frontend, you **must** send the token in the headers: 
    `{ headers: { Authorization: 'Bearer ' + token } }`.
4.  **Payload Security:** Never put sensitive data (like passwords) in the `jwt.sign` payload. It is encoded, not encrypted—anyone can read it.

### The Mental Model:
> **Sessions:** Server keeps a list. You bring a ID number. Server checks the list.
> **JWT:** Server gives you a signed certificate. You bring the certificate. Server checks the signature math.