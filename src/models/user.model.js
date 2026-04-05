const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "username is required"],
      trim: true,
      unique: [true, "username is required"],
    },
    email: {
      type: String,
      required: [true, "email is required"],
      trim: true,
      unique: [true, "unique email is reauired"],
    },
    password: {
      type: String,
      required: [true, "password is required!"],
      trim: true,
    },
    verified:{
      type:Boolean,
      default: false
    }
  },
  {
    timestamps: true,
  },
);
const userModel = mongoose.model("user", userSchema);
module.exports = userModel;
