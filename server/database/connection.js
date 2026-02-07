const mongoose = require('mongoose')

function RunServer()
{
    try{
        mongoose.connect('mongodb://127.0.0.1:27017/abcd')
        console.log('Connected to MongoDB successfully')
        }
    catch(error){
        console.log('mongodb not connected')
    }
}
module.exports = RunServer;