const express = require('express');
const router=express.Router({mergeParams:true});
const Listing=require("../models/listing.js");
const wrapAsync=require("../utils/wrapAsync.js");
const ExpressError=require("../utils/ExpressError.js");
const {listingSchema,reviewSchema}=require("../schema.js");
const User=require("../models/user.js");
const passport=require("passport");
const { saveRedirectUrl } = require('../middleware.js');
const userController=require("../controllers/user.js");

router.route("/signup").get(userController.renderSignupForm)
.post(wrapAsync(userController.signUp));


router.route("/login").get(userController.renderLoginForm)
.post(saveRedirectUrl,passport.authenticate('local',
    { failureRedirect: '/login' ,failureFlash:true}),
    userController.login);

router.get("/logout",userController.logout);

module.exports = router;