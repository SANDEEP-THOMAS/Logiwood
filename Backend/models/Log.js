const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
    sku: {
        type: String,
        required: [true, 'SKU (Stock Keeping Unit) is required'],
        unique: true,
        trim: true
    },
    type: {
        type: String,
        required: true,
        enum: ['Round', 'Sawn'], // Strictly forces either round logs or cut planks
    },
    dimensions: {
        lengthFt: { 
            type: Number, 
            required: [true, 'Length in feet is required'] 
        },
        // Girth is only used for 'Round' logs
        girthIn: { 
            type: Number 
        }, 
        // Width and Thickness are only used for 'Sawn' timber
        widthIn: { 
            type: Number 
        },
        thicknessIn: { 
            type: Number 
        }
    },
    volumeCft: {
        type: Number,
        required: true // We will calculate this automatically in the controller!
    },
    pricePerCft: {
        type: Number,
        required: [true, 'Price per cubic foot is required']
    },
    totalPrice: {
        type: Number,
        required: true // volumeCft * pricePerCft
    },
    imageUrl: {
        type: String,
        required: [true, 'Image URL from Cloudinary is required']
    },
    status: {
        type: String,
        enum: ['In Stock', 'Sold'],
        default: 'In Stock'
    }
}, { 
    timestamps: true // Automatically adds createdAt and updatedAt dates
});

module.exports = mongoose.model('Log', logSchema);