const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
    {
        postId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Post",
            index: true,
            required: true,
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        text: {
            type: String,
            required: true,
            maxlength: 500,
            trim: true,
        },

        isDeleted: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    });

commentSchema.index({
    postId: 1,
    createdAt: -1
});

commentSchema.index({
    userId: 1,
    createdAt: -1,
});

const Comment = mongoose.model("Comment", commentSchema);
module.exports = Comment;