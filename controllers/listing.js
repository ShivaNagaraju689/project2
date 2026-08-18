const Listing = require("../model/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = (async (req,res) =>{
    const allListings = await Listing.find({});
    res.render("listings/index",{allListings});
});

module.exports.newListingform = (req,res) =>{
    res.render("listings/new");
};

module.exports.newListingdisplay = async (req,res,next) =>{
        let response = await geocodingClient.forwardGeocode({
    query: req.body.listing.location,
    limit: 1
    })
    .send()



        let url = req.file.path;
        let filename = req.file.filename;
        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id;
        newListing.image = {url,filename}
        newListing.geometry = response.body.features[0].geometry;

        
        let savedListing = await newListing.save();
        console.log(savedListing);
        req.flash("success","New Listing is Created");
        res.redirect("/listings");
};

module.exports.visibilityListings = async (req,res) =>{
    let {id} = req.params;
    let listing = await Listing.findById(id).populate({path:"reviews",populate:"author"}).populate("owner");
    if(!listing){
        req.flash("error","Listing your trying is deleted");
        return res.redirect("/listings");
    }
    res.render("listings/show",{listing});
}

module.exports.editListingForm = async (req,res) =>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
    req.flash("success","New Listing is Edited");
    if(!listing){
        req.flash("error","Listing your trying is deleted");
        return res.redirect("/listings");
    }
    let orginalImageUrl = listing.image.url;
    orginalImageUrl = orginalImageUrl.replace("/upload" , "/upload/h_300,w_250")
    res.render("listings/edit",{listing,orginalImageUrl});
}

module.exports.updateListingForm = async (req,res)=>{
    if(!req.body.listing){
            throw new ExpressError(400,"send valid data from server");
        }
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id,{...req.body.listing});

        if(typeof req.file !== "undefined"){
            let url = req.file.path;
            let filename = req.file.filename;
            listing.image = {url,filename};
            await listing.save();
        }
    req.flash("success","Listing is Updated");
    res.redirect(`/listings/${id}`);
}

module.exports.deleteListing = async (req,res)=>{
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success","Listing is deleted");
    res.redirect("/listings");
}