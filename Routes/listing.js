const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync.js");

const Listing = require("../model/listing.js");
const {isLoggedin,isOwner,validateListing} = require("../middleware.js");
const ListingControl = require("../controllers/listing.js")
const multer  = require('multer');
const {storage} = require("../cloudConfig.js");
const upload = multer({ storage });


router.route("/")
    .get(wrapAsync(ListingControl.index))
    .post(
        isLoggedin,
        // validateListing,
        // upload image code bottom line
        upload.single("listing[image]"),
        wrapAsync(ListingControl.newListingdisplay)
    );


//new Route
router.get("/new",isLoggedin, ListingControl.newListingform);

router.route("/:id")
    .get(wrapAsync(ListingControl.visibilityListings))
    .put(isLoggedin,isOwner,  upload.single("listing[image]"), wrapAsync(ListingControl.updateListingForm))
    .delete(isLoggedin,isOwner,wrapAsync(ListingControl.deleteListing));

//edit Route
router.get("/:id/edit",isLoggedin,isOwner,wrapAsync(ListingControl.editListingForm));


module.exports = router;