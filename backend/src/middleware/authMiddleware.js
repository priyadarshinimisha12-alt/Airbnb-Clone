import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Always load fresh role and active status from MongoDB rather than trusting JWT claims.
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "User Not Found" });
    }

    if (user.isActive === false) {
      return res
        .status(403)
        .json({ message: "Account is suspended. Please contact support." });
    }

    if (!user.role) {
      user.role = "customer";
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: "Not authorized, token invalid" });
  }
};

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authorized, authentication required" });
    }

    const role = req.user.role || "customer";
    if (!allowedRoles.includes(role)) {
      return res
        .status(403)
        .json({ message: "Forbidden: insufficient permissions" });
    }

    return next();
  };
};
