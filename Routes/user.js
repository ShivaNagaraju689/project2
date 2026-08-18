const express = require("express");
const router = express.Router({mergeParams:true});
const User = require("../model/user");
const wrapAsync = require("../utils/wrapAsync");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware");
const userControl = require("../controllers/user");

router.route("/signup")
    .get( userControl.signupForm)
    .post(wrapAsync(userControl.signup));

router.route("/login")
    .get( userControl.loginForm)
    .post(saveRedirectUrl, passport.authenticate('local', { failureRedirect: '/login',failureFlash : true }),userControl.login);


router.get("/logout", userControl.logout)

module.exports = router;