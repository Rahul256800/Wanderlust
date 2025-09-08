const Listing=require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken=process.env.MAP_TOKEN;

const geocodingClient = mbxGeocoding({ accessToken: mapToken });

//All lstings
module.exports.index=async(req,res)=>{
    const allListings= await Listing.find({});
    res.render("listings/index.ejs",{allListings});
};

//new listing
module.exports.renderNewForm=(req,res)=>{
    res.render("listings/new");
};

//show listing
module.exports.showListing=async (req,res)=>{
    const {id}=req.params;
    const Listings = await Listing.findById(id).populate(
        {path:"reviews",populate:{path:"author"},
    })
        .populate("owner");
    if(!Listings){
        req.flash("error","Listing you requested for not existed!");
        res.redirect("/listings")
    }
    console.log(Listings);
    res.render("listings/show.ejs",{Listings});
};

module.exports.createListing=async (req,res)=>{
    // const{title,description,image,price,location,country}=req.body;
    //let newListing =req.body;
    //new Listing(newListing); instead of the above two lines we are using the line below
    const response= await geocodingClient.forwardGeocode({
        query:req.body.listing.location,
        limit: 1
        })
        .send()
    let url=req.file.path;
    let filename=req.file.filename;
    const newlisting=new Listing(req.body.listing);
    newlisting.owner=req.user._id;
    newlisting.image={url,filename};
    newlisting.geometry=response.body.features[0].geometry;
    await newlisting.save();
    req.flash("success","New listing created!");
    res.redirect("/listings");
};

//Edit listing
module.exports.editListing=async (req,res)=>{
    const {id}=req.params;
    const Listings = await Listing.findById(id);
    res.render("listings/edit.ejs",{Listings})
};

//Update Listing
module.exports.updateListing=async(req,res)=>{
    const {id}=req.params;
    let listing=await Listing.findByIdAndUpdate(id,{...req.body.isting});

    if(typeof req.file !== "undefined"){
        let url=req.file.path;
        let filename=req.file.filename;
        listing.image={url,filename};
        await listing.save();
    }
    req.flash("success","Listing updated!");
    res.redirect(`/listings/${id}`);
};

//Delete Listing
module.exports.deleteListing=async(req,res)=>{
    const {id}=req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success","Listing deleted!");
    res.redirect("/listings");
};