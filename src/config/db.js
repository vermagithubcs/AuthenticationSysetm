const mongoose = require('mongoose');
async function connectDb(){
    try{
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Successfully Connected to Database!")
    }catch(err){
        console.error(err);
        throw new Error("MONGO_URI can't be connected to database!");
    }
}
module.exports = connectDb;