require('dotenv').config();
if (!process.env.GOOGLE_CLIENT_ID) {
  throw new Error("Google client id is not defined in environment variables");
}
if (!process.env.GOOGLE_CLIENT_SECRET) {
  throw new Error(
    "Google client secret is not defined in environment variables",
  );
}
if (!process.env.GOOGLE_REFRESH_TOKEN) {
  throw new Error(
    "Google refresh token is not defined in environment variables",
  );
}
if (!process.env.GOOGLE_USER) {
  throw new Error("Google user is not defined in environment variables");
}
if(!process.env.GOOGLE_PASS){
  throw new Error("Google pass is not defined in envirnoment variables")
}
const config = {
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_PASS:process.env.GOOGLE_PASS,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  GOOGLE_REFRESH_TOKEN: process.env.GOOGLE_REFRESH_TOKEN,
  GOOGLE_USER: process.env.GOOGLE_USER,
};
module.exports = {
  config
}
