const express = require("express");
const router = express.Router({mergeParams:true});
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");

const Review = require("../model/review.js");
const Listing = require("../model/listing.js");
const {validateReview,isLoggedin,isReviewAuthor} = require("../middleware.js");
const ReviewControl = require("../controllers/review.js");



//Review Route
//post review route

router.post("/",validateReview,isLoggedin,wrapAsync(ReviewControl.createReview));

//Review Delete Route
router.delete("/:reviewId",isLoggedin,isReviewAuthor,wrapAsync(ReviewControl.reviewDelete));

module.exports = router;