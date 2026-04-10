const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1]; // Get token from Bearer string

  if (!token) return res.status(401).json({ message: "No token, no entry!" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Put the wristband info back into req.user
    next();
  } catch (err) {
    res.status(403).json({ message: "Invalid or expired token" });
  }
};

const authorize = (requiredRole) => {
  return (req, res, next) => {
    // req.user was populated by your verifyToken middleware
    if (req.user && req.user.role === requiredRole) {
      return next();
    }
    res.status(403).json({ message: "Forbidden: Wrong Role" });
  };
};

module.eports={verifyToken,authorize}