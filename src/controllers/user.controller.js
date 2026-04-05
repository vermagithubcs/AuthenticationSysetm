const userModel = require("../models/user.model");
const bcrypt = require("bcryptjs");
// const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const sessionModel = require("../models/session.model");
const { sendEmail } = require("../services/email.service");
const otpModel = require("../models/otp.model");
const { generateOtp, getOtpHtml } = require("../utils/utils");

async function registerController(req, res) {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(404).json({
      message: "All fields are required!",
    });
  }
  const isAlready = await userModel.findOne({
    $or: [{ username }, { email }],
  });
  if (isAlready) {
    return res.status(409).json({
      message: "User already exists!",
    });
  }
  const hash = await bcrypt.hash(password, 10);
  // const hash = crypto.createHash("sha256").update(password).digest("hex");
  const user = await userModel.create({
    username,
    email,
    password: hash,
  });
  const otp = generateOtp();
  const html = getOtpHtml(otp);
  const otpHash = await bcrypt.hash(otp, 10);
  await otpModel.create({
    email,
    user: user._id,
    otpHash,
  });
  await sendEmail(email, "OTP Verification", `Your Otp code is${otp}`, html);
  res.status(201).json({
    message: "Successfully Registerd!",
    user: {
      username: user.username,
      email: user.email,
      verified: user.verified,
    },
  });
}
async function getMe(req, res) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(401).json({
      message: "Unauthorized access, token is not provided!",
    });
  }
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await userModel.findById(decoded.id).select("-password");
  res.status(200).json({
    message: "Data successfully fetched!",
    user,
  });
}
async function loginUser(req, res) {
  const { email, password } = req.body;
  const user = await userModel.findOne({ email });
  if (!user) {
    return res.status(400).json({ message: "user or email not found!" });
  }
  if (!user.verified) {
    return res.status(400).json({
      message: "Email not verified!",
    });
  }
  const isPassword = await bcrypt.compare(password, user.password);
  if (!isPassword) {
    return res.status(400).json({ message: "Invalid Credentials" });
  }
  const refreshToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  const session = await sessionModel.create({
    user: user._id,
    refreshTokenHash,
    ip: req.ip,
    userAgent: req.headers["user-agent"],
  });
  const accessToken = jwt.sign(
    { id: user._id, sessionId: session._id },
    process.env.JWT_SECRET,
    { expiresIn: "15m" },
  );

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  res.status(200).json({
    message: "Login Successfully!",
    user: {
      id: user._id,
      email: user.email,
    },
    accessToken,
  });
}
async function refreshToken(req, res) {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return res.status(401).json({
      message: "Refresh token not found!",
    });
  }
  const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
  const session = await sessionModel.findOne({
    user: decoded.id,
    revoked: false,
  });

  if (!session) {
    return res.status(404).json({
      message: "Invalid refresh token!",
    });
  }
  const isValid = await bcrypt.compare(refreshToken, session.refreshTokenHash);
  if (!isValid) {
    return res.status(400).json({
      message: "Invalid refresh token!",
    });
  }
  const newRefreshToken = jwt.sign(
    {
      id: decoded.id,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
  const accessToken = jwt.sign(
    {
      id: decoded.id,
    },
    process.env.JWT_SECRET,
    { expiresIn: "15m" },
  );

  const newRefreshTokenHash = await bcrypt.hash(newRefreshToken, 10);
  session.refreshTokenHash = newRefreshTokenHash;
  await session.save();

  res.cookie("refreshToken", newRefreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  res.status(200).json({
    message: "Access token refreshed successfully!",
    accessToken,
  });
}
async function logoutUser(req, res) {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return res.status(400).json({
        message: "Refresh token not found",
      });
    }
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    const session = await sessionModel.findOne({
      user: decoded.id,
      revoked: false,
    });
    if (!session) {
      return res.status(400).json({
        message: "Invalid refresh token!",
      });
    }
    const isValid = await bcrypt.compare(
      refreshToken,
      session.refreshTokenHash,
    );
    if (!isValid) {
      return res.status(400).json({ message: "Invalid refresh token!" });
    }
    session.revoked = true;
    await session.save();

    res.clearCookie("refreshToken");
    res.status(200).json({
      message: "Logout Successfully!",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
}
async function logoutAllUser(req, res) {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return res.status(400).json({
      message: "Refresh token not found!",
    });
  }
  const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
  await sessionModel.updateMany(
    {
      user: decoded.id,
      revoked: false,
    },
    {
      revoked: true,
    },
  );
  res.clearCookie("refreshToken");
  res.status(200).json({
    message: "Logged out for all the devices successfully!",
  });
}
async function verifyEmail(req, res) {
  const { otp, email } = req.body;
  const otpHash = await bcrypt.hash(otp, 10);
  const otpDoc = await otpModel.findOne({
    email,
    otpHash,
  });
  if (!otpDoc) {
    return res.status(404).json({
      message: "Invalid Otp!",
    });
  }
  const user = await userModel.findByIdAndUpdate(otpDoc.user, {
    verified: true,
  });
  await otpModel.deleteMany({
    user: otpDoc.user,
  });
  return res.status(200).json({
    message: "Email verified successfully!",
    user: {
      username: user.username,
      email: user.email,
      verified: user.verified,
    },
  });
}
module.exports = {
  registerController,
  getMe,
  loginUser,
  refreshToken,
  logoutUser,
  logoutAllUser,
  verifyEmail,
};
