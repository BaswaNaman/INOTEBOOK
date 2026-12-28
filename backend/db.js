const mongoose=require('mongoose');
const mongoURL="mongodb://localhost:27017/inotebook";
const connectToMongo = async () => {
    try {
        await mongoose.connect(mongoURL);
        console.log("connected to mongo successfully");
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
    }
};
module.exports=connectToMongo;