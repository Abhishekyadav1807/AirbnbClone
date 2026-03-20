const mongoose = require("mongoose");
const Listing = require("../models/listing");
const initData = require("./data.js");

main()
  .then(() => {
    console.log("Connected to database");
  })
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/projecthotels");
}

const initDB = async () => {
  await Listing.deleteMany({});
  initData.data = initData.data.map((obj)=> ({...obj, owner:"69b70573d4cafa5d981b054b"}));
  await Listing.insertMany(initData.data);
  console.log("Data initialized");
};

initDB();