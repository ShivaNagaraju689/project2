const mongoose = require("mongoose");
const intitalData = require("./data.js");
const Listing = require("../model/listing.js");
const Mongos_url = "mongodb://127.0.0.1:27017/wanderlust";

async function main() {
    await mongoose.connect(Mongos_url)
}

main().then(res =>{
    console.log("connect to db");
}).catch(err =>{
    console.log(err);
});

const initDB = async () =>{
    await Listing.deleteMany({});
    intitalData.data = intitalData.data.map((obj) =>({...obj,owner:"6a563b93c9a92583051dc4b4"}))
    await Listing.insertMany(intitalData.data);
    console.log("data is initalized");
}


initDB();


