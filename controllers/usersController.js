import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import sendEmail from "../utils/emailService.js";

const prisma = new PrismaClient();

async function getAllUsers(req, res) {
  try {
    const users = await prisma.users.findMany({
      include: { roles: { select: { name: true } } },
    });
    res.json(users);
  } catch (err) {
    console.error("Error executing query", err.stack);
    res.status(500).json({ error: "Internal Server Error" });
  }
}

async function getUserById(req, res) {
  try {
    const { id } = req.params;
    const user = await prisma.users.findUnique({
      where: { id: parseInt(id) },

      include: { roles: { select: { name: true } } },
    });
    if (!user) {
      return res.status(404).json({ message: "user Not Found" });
    }
    res.json(user);
  } catch (error) {
    console.log("Error executing query");
    res.status(500).json({ error: "Internal Server Error" });
  }
}

async function createUser(req, res) {
  try {
    const { firstName, lastName, email, roleId } = req.body;
    const user = await prisma.users.create({
      data: {
        firstName,
        lastName,
        email,
        roleId,
      },
    });
    res.status(201).json(user);
  } catch (error) {
    console.error("Error executing query:", error);
    res.status(500).json({ error: error.message });
  }
}

async function updateUser(req, res) {
  try {
    const { id } = req.params;
    const { firstName, lastName, email } = req.body;
    const user = await prisma.users.update({
      where: { id: parseInt(id) },
      data: { firstName, lastName, email },
    });
    if (!user) {
      return res.status(404).json({ message: "user Not Found" });
    }
    res.json(user);
  } catch (error) {
    console.error("Error executing query:", error);
    res.status(500).json({ error: error.message });
  }
}

async function deleteUser(req, res) {
  try {
    const { id } = req.params;
    const user = await prisma.users.delete({
      where: { id: parseInt(id) },
    });

    if (!user) {
      return res.status(404).json({ message: "user Not Found" });
    }

    res.json({ message: "user deleted successfully" });
  } catch (error) {
    console.error("Error executing query:", error);
    res.status(500).json({ error: error.message });
  }
}

async function signUp(req, res) {
  const { firstName, lastName, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.users.create({
    data: {
      firstName,
      lastName,
      email,
      password: hashedPassword,
    },
  });

  res.status(201).json(user);
}

async function logIn(req, res) {
  const { email, password } = req.body;
  const user = await prisma.users.findUnique({
    where: { email },
    include: { roles: { select: { name: true } } },
  });

  if (!user) {
    return res.status(404).json({ message: "user Not Found" });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(401).json({ message: "Invalid Password" });
  }

  const token = jwt.sign(
    { id: user.id, roleId: user.roleId },
    process.env.JWT_SECRET,
    {
      expiresIn: "2h",
    },
  );

  res.json({ message: "Login successful", token });
}

async function userProfile(req, res) {
  const { email, password } = req.body;

  const user = await prisma.users.findUnique({
    where: { email },
    include: { roles: { select: { name: true } } },
  });

  if (!user) {
    return res.status(404).json({ message: "user Not Found" });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(401).json({ message: "Invalid Password" });
  }

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: "2h",
  });

  delete user.password;
  res.json({
    token,
    message: "User profile Information sent successfully",
    user,
  });
}

async function forgotPassword(req, res) {
  const email = req.body.email;
  const user = await prisma.users.findUnique({
    where: { email },
  });
  if (!user) {
    return res.status(404).json({ message: "user Not Found" });
  }
  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
  await prisma.users.update({
    where: { id: user.id },
    data: { otpCode, otpExpiresAt: otpExpiry },
  });
  try {
    await sendEmail(
      email,
      "Password Reset OTP",
      `<h1>Password Reset OTP Code</h1>
       <p>You requested a password reset. Use the following OTP code to reset your password:</p>
       <h2 style="color: #4CAF50; font-size: 32px; letter-spacing: 5px; text-align: center;">${otpCode}</h2>
       <p>This code will expire in 10 minutes.</p>
       <p>If you didn't request this, please ignore this email.</p>`,
    );
  } catch (error) {
    console.error("Error sending email:", error);
    return res.status(500).json({ message: "Failed to send OTP email" });
  }

  res.json({ message: "OTP sent to email" });
}

async function resetPassword(req, res) {
  const { email, otpCode, newPassword } = req.body;
  const user = await prisma.users.findUnique({
    where: { email },
  });
  if (!user) {
    return res.status(404).json({ message: "user Not Found" });
  }
  if (user.otpAttempts >= 5) {
    setTimeout(
      async () => {
        await prisma.users.update({
          where: { id: user.id },
          data: { otpAttempts: 0 },
        });
      },
      10 * 60 * 1000,
    );
    return res
      .status(400)
      .json({ message: "Too many OTP attempts. Please try again later." });
  }

  if (user.otpCode !== otpCode || user.otpExpiresAt < new Date()) {
    await prisma.users.update({
      where: { id: user.id },
      data: { otpAttempts: user.otpAttempts + 1 },
    });
    return res.status(400).json({ message: "Invalid or expired OTP code" });
  }
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await prisma.users.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      otpCode: null,
      otpExpiresAt: null,
      otpAttempts: 0,
    },
  });
  res.json({ message: "Password reset successful" });
}

export {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  signUp,
  logIn,
  userProfile,
  forgotPassword,
  resetPassword,
};
