const mongoose = require("mongoose");

const categorySchema = mongoose.Schema({
    name:{
        type: String,
        required: true,
        trim: true,
    },
    description:{
        type: String,
        required: true,
        trim: true,
    },
    courses:[{
        type: mongoose.Schema.Types.ObjectId,
        ref: "course",
    }]
})

module.exports = mongoose.model("Category", categorySchema);