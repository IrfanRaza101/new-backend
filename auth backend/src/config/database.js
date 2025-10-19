const mongoose = require('mongoose');

async function connectToDB(){
    // Connection of Clusters 
    await mongoose.connect(`mongodb+srv://${process.env.DB_NAME}:${process.env.DB_PASSWORD}@cluster0.uegcnsp.mongodb.net/Hackathon`)
    
}

module.exports = {
    connectToDB
}