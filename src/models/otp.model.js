const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: [true, "User is required!"],
    },
    otpHash: {
      type: String,
      required: [true, "OTP is required!"],
    },
    email: {
      type: String,
      required: [true, "Email is required!"],
    },
  },
  {
    timestamps: true,
  },
);
const otpModel = mongoose.model("otp", otpSchema);
module.exports = otpModel;
