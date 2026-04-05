const express = require("express");
const userController = require("../controllers/user.controller");
const router = express.Router();
/**
 * @route - Post /api/auth/register
 * @description - Create for register the user
 * @access public
 */
router.post("/register", userController.registerController);
/**
 * @route - Get /api/auth/get
 * @description - Get for data fetched
 * @access public
 */
router.get('/get',userController.getMe);
/**
 * @route - Post /api/auth/login
 * @description - login the user email and password
 * @access private
 */
router.post('/login',userController.loginUser)
/**
 * @route - get /api/auth/refreshToken
 * @description - generate a refresh token 
 * @access private
 */
router.get('/refreshToken',userController.refreshToken);
/**
 * @route - get /api/auth/logout
 * @description - logout the user
 * @access public
 */
router.get('/logout',userController.logoutUser);
/**
 * @route - get /api/auth/logoutAll
 * @description - logout for all devices
 * @access public
 */
router.get('/logoutAll',userController.logoutAllUser)
/**
 * @route - get /api/auth/verify-email
 * @description - verify the otp
 * @access private
 */
router.get('/verify-email',userController.verifyEmail)
module.exports = router;
