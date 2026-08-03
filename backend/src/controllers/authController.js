const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const {
  createUser,
  findUserByEmail,
  findUserById,
} = require("../models/userModel");

function createToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "8h",
    }
  );
}

async function register(request, response) {
  try {
    const {
      fullName,
      email,
      password,
      role = "therapist",
      jobTitle = "Speech Therapist",
      phone = null,
    } = request.body;

    if (!fullName?.trim()) {
      return response.status(400).json({
        message: "Full name is required.",
      });
    }

    if (!email?.trim()) {
      return response.status(400).json({
        message: "Email is required.",
      });
    }

    if (!password || password.length < 8) {
      return response.status(400).json({
        message: "Password must contain at least 8 characters.",
      });
    }

    const allowedRoles = ["admin", "therapist", "receptionist"];

    if (!allowedRoles.includes(role)) {
      return response.status(400).json({
        message: "Invalid user role.",
      });
    }

    const existingUser = await findUserByEmail(email);

    if (existingUser) {
      return response.status(409).json({
        message: "A user with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await createUser({
      fullName: fullName.trim(),
      email: email.trim(),
      passwordHash,
      role,
      jobTitle: jobTitle?.trim() || "Speech Therapist",
      phone: phone?.trim() || null,
    });

    const token = createToken(user);

    return response.status(201).json({
      message: "User registered successfully.",
      token,
      user,
    });
  } catch (error) {
    console.error("Registration error:", error);

    return response.status(500).json({
      message: "Could not register the user.",
    });
  }
}

async function login(request, response) {
  try {
    const { email, password } = request.body;

    if (!email?.trim()) {
      return response.status(400).json({
        message: "Email is required.",
      });
    }

    if (!password) {
      return response.status(400).json({
        message: "Password is required.",
      });
    }

    const user = await findUserByEmail(email.trim());

    if (!user) {
      return response.status(401).json({
        message: "Invalid email or password.",
      });
    }

    if (!user.is_active) {
      return response.status(403).json({
        message: "This account is inactive.",
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      return response.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const token = createToken(user);

    return response.json({
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        jobTitle: user.job_title,
        phone: user.phone,
        isActive: user.is_active,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return response.status(500).json({
      message: "Could not log in.",
    });
  }
}

async function getCurrentUser(request, response) {
  try {
    const user = await findUserById(request.user.id);

    if (!user) {
      return response.status(404).json({
        message: "User account was not found.",
      });
    }

    if (!user.is_active) {
      return response.status(403).json({
        message: "This account is inactive.",
      });
    }

    return response.json({
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        jobTitle: user.job_title,
        phone: user.phone,
        isActive: user.is_active,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
      },
    });
  } catch (error) {
    console.error("Current user error:", error);

    return response.status(500).json({
      message: "Could not load the current user.",
    });
  }
}

module.exports = {
  register,
  login,
  getCurrentUser,
};
