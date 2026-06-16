const likesRouter = require('express').Router();
const mongoose = require('mongoose');
const { userAuth } = require('../middlewares/auth');
const Post = require('../models/post');
const Like = require('../models/like');

likesRouter.post('/post/like/:postId', userAuth, async (req, res) => {
    try {
        const postId = req.params.postId;
        const userId = req.user._id;

        if (!mongoose.isValidObjectId(postId)) {
            throw new Error("Post not found!");
        }

        const post = await Post.findOne({
            _id: postId,
            isDeleted: false
        }).select("likeCount authorId");;

        if (!post) {
            throw new Error("Post not found!");
        }

        const existingLike = await Like.findOne({
            userId,
            postId
        });

        // UNLIKE
        if (existingLike) {
            await existingLike.deleteOne();

            post.likeCount = Math.max(0, post.likeCount - 1);
            await post.save();

            return res.status(200).json({
                success: true,
                liked: false,
                likeCount: post.likeCount,
                message: "Post unliked."
            });
        }

        // LIKE
        try {
            await Like.create({
                userId,
                postId
            });
        } catch (err) {
            if (err.code === 11000) {
                return res.status(200).json({
                    success: true,
                    liked: true,
                    likeCount: post.likeCount
                });
            }

            throw err;
        }

        post.likeCount += 1;
        await post.save();

        return res.status(200).json({
            success: true,
            liked: true,
            likeCount: post.likeCount,
            message: "Post liked."
        });
    } catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
});

likesRouter.get('/post/:postId/likes', userAuth, async (req, res) => {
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
            postId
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

        const likes = await Like.find(query)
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

        const hasMore = likes.length > limit;

        const results = hasMore
            ? likes.slice(0, limit)
            : likes;

        const nextCursor = hasMore
            ? results[results.length - 1].createdAt.toISOString()
            : null;

        const formattedLikes = results.map((like) => ({
            _id: like._id,
            likedAt: like.createdAt,
            user: like.userId
        }));

        return res.status(200).json({
            success: true,
            count: formattedLikes.length,
            hasMore,
            nextCursor,
            data: formattedLikes
        });

    } catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
});

module.exports = likesRouter;