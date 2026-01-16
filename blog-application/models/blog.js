const { Schema, model } = require("mongoose");

const blogScema = new Schema({
    title : {
        type : String,
        required : true,
    }, 
    body : {
        type : String,
        required : true,
    },
    coverImageURL : {
        type : String, 
        required : true,
    },
    createdBy : {
        type : Schema.Types.ObjectId,
        ref : "User",
        required : true,
    },

},
    {
        timestamps : true
    }
    
);

const Blog = model("Blog", blogScema);

module.exports = Blog;