const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
        index: true,
    },
    description: {
        type: String,
        trim: true,
        maxlength: 3000
    },

    images: {
        type: [String],
    },

    likeCount: {
        type: Number,
        default: 0
    },

    commentCount: {
        type: Number,
        default: 0
    },

    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
});

postSchema.index({
    authorId: 1,
    createdAt: -1
});

const Post = mongoose.model("Post", postSchema);
module.exports = Post;