const Listing = require("../models/listing");


module.exports.index = async (req, res) => {
    let filter = {};
    
    // Search by title, location, or country
    if (req.query.q && req.query.q.trim() !== "") {
        const searchRegex = new RegExp(req.query.q.trim(), "i");
        filter.$or = [
            { title: searchRegex },
            { location: searchRegex },
            { country: searchRegex },
        ];
    }

    // Filter by category
    if (req.query.category && req.query.category.trim() !== "") {
        filter.category = req.query.category;
    }

    const allListings = await Listing.find(filter);
    res.render("listings/index.ejs", { 
        allListings, 
        searchQuery: req.query.q || "", 
        activeCategory: req.query.category || "" 
    });
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id).populate({path:"reviews", populate:{path: "author",},}).populate("owner");
    if(!listing){
        req.flash("error", "Listing you requested does not exist!");
        res.redirect("/listings");
    }
    else{
    res.render("listings/show.ejs", { listing });
    } 
};

module.exports.createListing = async (req, res, next) => {
    let url = req.file.path;
    let filename = req.file.filename; 
    const listingData = req.body.listing;
    // If no image URL provided, use the default
    if (!listingData.image || !listingData.image.url || listingData.image.url.trim() === "") {
        listingData.image = {
            filename: "listingimage",
            url: "https://images.unsplash.com/photo-1625505826533-5c80aca7d157?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=60"
        };
    }
    const newListing = new Listing(listingData);
    newListing.owner = req.user._id;
    newListing.image = { url, filename };
    await newListing.save();
    req.flash("success","New Listing Created!");
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/h_200,w_250");
    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    // const listingData = req.body.listing;
    // // If no image URL provided, use the default
    // if (!listingData.image || !listingData.image.url || listingData.image.url.trim() === "") {
    //     listingData.image = {
    //         filename: "listingimage",
    //         url: "https://images.unsplash.com/photo-1625505826533-5c80aca7d157?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=60"
    //     };
    // }

    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    if(typeof req.file !== "undefined"){
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }
   

    req.flash("success","Listing Updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success","Listing Deleted!");
    res.redirect("/listings");
};