const commentRouter = require('express').Router();
const mongoose = require('mongoose');
const { userAuth } = require('../middlewares/auth');
const Post = require('../models/post');
const Comment = require('../models/comment');

commentRouter.post("/post/:postId/comment", userAuth, async (req, res) => {
    try {
        const { postId } = req.params;
        const { text } = req.body;
        const userId = req.user._id;

        if (!mongoose.isValidObjectId(postId)) {
            throw new Error("Invalid post!");
        }

        if (
            typeof text !== "string" ||
            !text?.trim()
        ) {
            throw new Error(
                "Comment text is required!"
            );
        }

        if (text.trim().length > 500) {
            throw new Error(
                "Comment cannot exceed 500 characters!"
            );
        }

        const post = await Post.findOne({
            _id: postId,
            isDeleted: false,
        }).select("commentCount");

        if (!post) {
            throw new Error("Post not found!");
        }

        const comment = new Comment({
            postId,
            userId,
            text: text.trim(),
        });

        await comment.save();

        post.commentCount += 1;
        await post.save();

        return res.status(201).json({
            success: true,
            message: "Comment added!"
        });
    } catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

commentRouter.get('/post/:postId/comments', userAuth, async (req, res) => {
    try {
        const { postId } = req.params;
        const { cursor } = req.query;

        let limit = Number(req.query.limit) || 20;
        limit = Math.max(1, Math.min(limit, 50));

        if (!mongoose.isValidObjectId(postId)) {
            throw new Error("Invalid post!");
        }

        const post = await Post.exists({
            _id: postId,
            isDeleted: false,
        });

        if (!post) {
            throw new Error("Post not found!");
        }

        const query = {
            postId,
            isDeleted: false,
        };

        // cursor pagination
        if (cursor) {
            const cursorDate = new Date(cursor);

            if (isNaN(cursorDate.getTime())) {
                throw new Error("Invalid cursor");
            }

            query.createdAt = {
                $lt: cursorDate
            };
        }

        const comments = await Comment.find(query)
            .select('createdAt userId text')
            .populate({
                path: "userId",
                select: "fullName photoUrl headline slug",
                options: {
                    lean: true
                }
            })
            .sort({
                createdAt: -1,
                _id: -1,
            })
            .limit(limit + 1)
            .lean();

        const hasMore = comments.length > limit;

        const results = hasMore
            ? comments.slice(0, limit)
            : comments;

        const nextCursor = hasMore
            ? results[results.length - 1].createdAt.toISOString()
            : null;

        const formattedComments = results.map((comment) => ({
            _id: comment._id,
            text: comment.text,
            commentedAt: comment.createdAt,
            user: comment.userId,
        }));

        return res.status(200).json({
            success: true,
            count: formattedComments.length,
            hasMore,
            nextCursor,
            data: formattedComments
        });

    } catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
});

commentRouter.delete("/comment/:commentId", userAuth, async (req, res) => {
    try {
        const { commentId } = req.params;
        const userId = req.user._id;

        if (!mongoose.isValidObjectId(commentId)) {
            throw new Error("Try again!");
        }

        const comment = await Comment.findOne({
            _id: commentId,
            isDeleted: false,
        }).select("postId userId");

        if (!comment) {
            throw new Error("Comment not found!");
        }

        const post = await Post.findOne({
            _id: comment.postId,
            isDeleted: false,
        }).select("authorId commentCount");

        if (!post) {
            throw new Error("Post not found!");
        }

        const isCommentOwner =
            comment.userId.toString() ===
            userId.toString();

        const isPostOwner =
            post.authorId.toString() ===
            userId.toString();

        if (!isCommentOwner && !isPostOwner) {
            throw new Error(
                "You are not authorized to delete this comment!"
            );
        }

        comment.isDeleted = true;
        await comment.save();

        post.commentCount = Math.max(
            0,
            post.commentCount - 1
        );

        await post.save();

        return res.status(200).json({
            success: true,
            commentCount: post.commentCount,
            message: "Comment deleted!",
        });

    } catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

module.exports = commentRouter;