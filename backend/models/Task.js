const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    instructions: {
        type: String,
        required: true
    },
    originalImagePath: {
        type: String,
        required: true
    },
    editedImagePath: {
        type: String,
        default: null
    },
    status: {
        type: String,
        enum: ['pending', 'completed'],
        default: 'pending'
    }
}, { timestamps: true });

module.exports = mongoose.model('Task', TaskSchema);
