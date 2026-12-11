import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import Listing from "../models/Listing.js";

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role || "customer" },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );
};

const formatAuthResponse = (user, includeToken = false) => {
  const payload = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role || "customer",
    isActive: user.isActive !== false,
    phone: user.phone || "",
    avatar: user.avatar || "",
    bio: user.bio || "",
    wishlist: user.wishlist,
    createdAt: user.createdAt,
  };

  if (includeToken) {
    payload.token = generateToken(user);
  }

  return payload;
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password, accountType } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill all the fields" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Only allow public registration as customer ("user") or property owner ("admin" -> internal "host").
    // Never allow public registration of platform super-admin ("admin").
    const assignedRole = accountType === "admin" ? "host" : "customer";

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: assignedRole,
      isActive: true,
    });

    res.status(201).json(formatAuthResponse(user, true));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide email and password" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).populate("wishlist");
    if (user && (await user.matchPassword(password))) {
      if (user.isActive === false) {
        return res
          .status(403)
          .json({ message: "Account is suspended. Please contact support." });
      }

      return res.json(formatAuthResponse(user, true));
    }

    res.status(401).json({ message: "Invalid email or password" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("wishlist");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const userData = user.toObject();
    userData.role = userData.role || "customer";
    userData.isActive = userData.isActive !== false;
    res.json(userData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const toggleWishlist = async (req, res) => {
  try {
    const { listingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(400).json({ message: "Invalid listing ID" });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const exists = user.wishlist.some((id) => id.toString() === listingId);
    const listing = await Listing.findById(listingId);
    if (!listing || (listing.isActive === false && !exists)) {
      return res.status(404).json({ message: "Listing not found" });
    }

    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== listingId);
    } else {
      user.wishlist.push(listingId);
    }

    await user.save();
    await user.populate("wishlist");

    res.json(user.wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const syncWishlist = async (req, res) => {
  try {
    const { listingIds } = req.body;
    if (!Array.isArray(listingIds)) {
      return res.status(400).json({ message: "listingIds must be an array" });
    }

    const validIds = listingIds.filter((id) =>
      mongoose.Types.ObjectId.isValid(id)
    );

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (validIds.length > 0) {
      const activeListings = await Listing.find({
        _id: { $in: validIds },
        isActive: { $ne: false },
      }).select("_id");

      const existingSet = new Set(user.wishlist.map((id) => id.toString()));
      for (const item of activeListings) {
        const idStr = item._id.toString();
        if (!existingSet.has(idStr)) {
          user.wishlist.push(item._id);
          existingSet.add(idStr);
        }
      }
      await user.save();
    }

    await user.populate("wishlist");
    res.json(user.wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { name, phone, avatar, bio } = req.body;
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({ message: "Name cannot be empty" });
      }
      user.name = name.trim();
    }
    if (phone !== undefined) user.phone = String(phone).trim();
    if (avatar !== undefined) user.avatar = String(avatar).trim();
    if (bio !== undefined) user.bio = String(bio).trim();

    await user.save();
    await user.populate("wishlist");
    res.json(formatAuthResponse(user, false));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateMyPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Current password and new password are required" });
    }
    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "New password must be at least 6 characters" });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    user.password = newPassword;
    await user.save();
    res.json({ message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
