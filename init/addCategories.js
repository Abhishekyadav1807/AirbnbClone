// One-time script to add categories to existing listings in the database
// Run with: node init/addCategories.js
// This does NOT delete any listings — it only updates the category field

require('dotenv').config();
const mongoose = require("mongoose");
const Listing = require("../models/listing");

const dbUrl = process.env.ATLASDB_URL;

// Category mapping based on listing titles/descriptions
const categoryMap = {
    "Cozy Beachfront Cottage": "Trending",
    "Modern Loft in Downtown": "Iconic Cities",
    "Mountain Retreat": "Mountain",
    "Historic Villa in Tuscany": "Iconic Cities",
    "Secluded Treehouse Getaway": "Domes",
    "Beachfront Paradise": "Pools",
    "Rustic Cabin by the Lake": "Camping",
    "Luxury Penthouse with City Views": "Rooms",
    "Ski-In/Ski-Out Chalet": "Arctic",
    "Safari Lodge in the Serengeti": "Farms",
    "Historic Canal House": "Iconic Cities",
    "Private Island Retreat": "Boats",
    "Charming Cottage in the Cotswolds": "Farms",
    "Historic Brownstone in Boston": "Iconic Cities",
    "Beachfront Bungalow in Bali": "Pools",
    "Mountain View Cabin in Banff": "Mountain",
    "Art Deco Apartment in Miami": "Trending",
    "Tropical Villa in Phuket": "Pools",
    "Historic Castle in Scotland": "Castles",
    "Desert Oasis in Dubai": "Trending",
    "Rustic Log Cabin in Montana": "Camping",
    "Beachfront Villa in Greece": "Rooms",
    "Eco-Friendly Treehouse Retreat": "Domes",
    "Historic Cottage in Charleston": "Rooms",
    "Modern Apartment in Tokyo": "Iconic Cities",
    "Lakefront Cabin in New Hampshire": "Camping",
    "Luxury Villa in the Maldives": "Boats",
    "Ski Chalet in Aspen": "Arctic",
    "Secluded Beach House in Costa Rica": "Trending",
};

async function addCategories() {
    await mongoose.connect(dbUrl);
    console.log("Connected to database");

    let updated = 0;
    let skipped = 0;

    for (const [title, category] of Object.entries(categoryMap)) {
        const result = await Listing.updateMany(
            { title: title, $or: [{ category: { $exists: false } }, { category: null }, { category: "" }] },
            { $set: { category: category } }
        );
        if (result.modifiedCount > 0) {
            console.log(`✓ "${title}" → ${category}`);
            updated += result.modifiedCount;
        } else {
            skipped++;
        }
    }

    // For any listings not in the map, assign "Trending" as default
    const untagged = await Listing.updateMany(
        { $or: [{ category: { $exists: false } }, { category: null }, { category: "" }] },
        { $set: { category: "Trending" } }
    );
    if (untagged.modifiedCount > 0) {
        console.log(`✓ ${untagged.modifiedCount} other listing(s) → Trending (default)`);
        updated += untagged.modifiedCount;
    }

    console.log(`\nDone! Updated: ${updated}, Already had category: ${skipped}`);
    mongoose.disconnect();
}

addCategories();
