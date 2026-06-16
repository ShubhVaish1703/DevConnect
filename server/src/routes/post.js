const { default: mongoose } = require('mongoose');
const { userAuth } = require('../middlewares/auth');
const Post = require('../models/post');
const { validateCreatePostData, validateUpdatePostData } = require('../utils/validation');
const Like = require('../models/like');
const ConnectionRequest = require('../models/connectionRequest');

const postRouter = require('express').Router();

postRouter.post('/posts/create', userAuth, async (req, res) => {
    try {
        validateCreatePostData(req);
        const user = req.user;

        const { description, images } = req.body;

        // 1. create instance
        const post = new Post({
            authorId: user._id,
            description: description?.trim() || "",
            images: images || []
        });

        // 2. save to DB
        await post.save();

        // 3. response
        return res.status(201).json({
            success: true,
            message: "Post created successfully",
            data: post
        });
    }
    catch (err) {
        res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

postRouter.get("/posts/get-my-posts", userAuth, async (req, res) => {
    try {
        const user = req.user;

        let limit = parseInt(req.query.limit) || 20;
        limit = Math.min(limit, 50);

        const { cursor } = req.query;

        const query = {
            authorId: user._id,
            isDeleted: false,
        };

        // 👉 cursor logic (fetch older posts)
        if (cursor) {
            const cursorDate = new Date(cursor);

            if (isNaN(cursorDate.getTime())) {
                throw new Error("Invalid cursor");
            }

            query.createdAt = {
                $lt: cursorDate,
            };
        }

        // 1. fetch posts
        const posts = await Post.find(query)
            .populate({
                path: "authorId",
                select: "fullName photoUrl headline slug",
            })
            .sort({
                createdAt: -1,
                _id: -1,
            })
            .limit(limit + 1) // extra for hasMore check
            .lean();

        const hasMore = posts.length > limit;

        const results = hasMore
            ? posts.slice(0, limit)
            : posts;

        const nextCursor = hasMore
            ? results[results.length - 1].createdAt.toISOString()
            : null;

        const postIds = results.map(
            (post) => post._id
        );

        // 2. get likes
        const likes = await Like.find({
            userId: user._id,
            postId: { $in: postIds },
        })
            .select("postId")
            .lean();

        const likedPostIds = new Set(
            likes.map((l) =>
                l.postId.toString()
            )
        );

        // 3. format posts
        const formattedPosts = results.map(
            (post) => {
                const { authorId, ...rest } =
                    post;

                return {
                    ...rest,
                    author: authorId,
                    isLiked:
                        likedPostIds.has(
                            post._id.toString()
                        ),
                };
            }
        );

        return res.status(200).json({
            success: true,
            limit,
            hasMore,
            nextCursor,
            count: formattedPosts.length,
            data: formattedPosts,
        });
    } catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

postRouter.get("/posts/get-my-post/:postId", userAuth, async (req, res) => {
    try {
        const postId = req.params.postId;
        const userId = req.user._id;

        if (!mongoose.isValidObjectId(postId)) {
            throw new Error("Invalid post ID!");
        }

        const post = await Post
            .findOne({
                _id: postId,
                authorId: userId,
                isDeleted: false,
            })
            .populate({
                path: "authorId",
                select:
                    "fullName photoUrl headline slug",
            })
            .lean();

        if (!post) {
            throw new Error("Post not found!");
        }

        const {
            authorId,
            ...rest
        } = post;

        return res.status(200).json({
            success: true,
            data: {
                ...rest,
                author: authorId,
            },
        });
    } catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

postRouter.get("/posts/get-posts/:authorId", userAuth, async (req, res) => {
    try {
        const user = req.user;
        const authorId = req.params.authorId;

        // valid mongodb Id
        if (!mongoose.isValidObjectId(authorId)) {
            throw new Error('Invalid Author!');
        }

        let limit = parseInt(req.query.limit) || 20;
        limit = Math.min(limit, 50);

        const { cursor } = req.query;

        const query = {
            authorId,
            isDeleted: false,
        };

        // 👉 cursor logic (fetch older posts)
        if (cursor) {
            const cursorDate = new Date(cursor);

            if (isNaN(cursorDate.getTime())) {
                throw new Error("Invalid cursor");
            }

            query.createdAt = {
                $lt: cursorDate,
            };
        }

        // 1. fetch posts
        const posts = await Post.find(query)
            .populate({
                path: "authorId",
                select: "fullName photoUrl headline slug",
            })
            .sort({
                createdAt: -1,
                _id: -1,
            })
            .limit(limit + 1) // extra for hasMore check
            .lean();

        const hasMore = posts.length > limit;

        const results = hasMore
            ? posts.slice(0, limit)
            : posts;

        const nextCursor = hasMore
            ? results[results.length - 1].createdAt.toISOString()
            : null;

        const postIds = results.map(
            (post) => post._id
        );

        // 2. get likes
        const likes = await Like.find({
            userId: user._id,
            postId: { $in: postIds },
        })
            .select("postId")
            .lean();

        const likedPostIds = new Set(
            likes.map((l) =>
                l.postId.toString()
            )
        );

        // 3. format posts
        const formattedPosts = results.map(
            (post) => {
                const { authorId, ...rest } =
                    post;

                return {
                    ...rest,
                    author: authorId,
                    isLiked:
                        likedPostIds.has(
                            post._id.toString()
                        ),
                };
            }
        );

        return res.status(200).json({
            success: true,
            limit,
            hasMore,
            nextCursor,
            count: formattedPosts.length,
            data: formattedPosts,
        });
    } catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

postRouter.delete('/posts/delete/:postId', userAuth, async (req, res) => {
    try {
        const userId = req.user._id;
        const postId = req.params.postId;

        // valid mongodb Id
        if (!mongoose.isValidObjectId(postId)) {
            throw new Error('Invalid Post!');
        }

        // 1. find post and ensure ownership
        const post = await Post.findOne({
            _id: postId,
            authorId: userId,
            isDeleted: false
        });

        if (!post) {
            throw new Error("Post not found or already deleted!");
        }

        // 2. soft delete
        post.isDeleted = true;
        await post.save();

        return res.status(200).json({
            success: true,
            message: "Post deleted successfully"
        });

    } catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
});

postRouter.patch('/posts/update/:postId', userAuth, async (req, res) => {
    try {
        const userId = req.user._id;
        const postId = req.params.postId;

        // 1. validate input
        validateUpdatePostData(req);

        const { description, images } = req.body;

        // 3. find post + ownership check
        const post = await Post.findOne({
            _id: postId,
            authorId: userId,
            isDeleted: false
        });

        if (!post) {
            throw new Error("Post not found or unauthorized");
        }

        // 4. update fields (PATCH style)
        if (description !== undefined) {
            post.description = description.trim();
        }

        if (images !== undefined) {
            post.images = images;
        }

        // 5. save updated post
        await post.save();

        return res.status(200).json({
            success: true,
            message: "Post updated successfully",
            data: post
        });

    } catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
});

// get my feed

const buildCursorQuery = (cursor) => {
    if (!cursor) return {};

    let parsed;

    try {
        parsed =
            typeof cursor === "string"
                ? JSON.parse(cursor)
                : cursor;
    } catch {
        throw new Error("Invalid cursor");
    }

    const { createdAt, _id } = parsed;

    if (
        !createdAt ||
        !_id ||
        !mongoose.isValidObjectId(_id)
    ) {
        throw new Error("Invalid cursor");
    }

    return {
        $or: [
            {
                createdAt: {
                    $lt: new Date(createdAt),
                },
            },
            {
                createdAt: new Date(createdAt),
                _id: {
                    $lt: _id,
                },
            },
        ],
    };
};

// GET MY FEED
postRouter.get("/posts/get-my-feed", userAuth, async (req, res) => {
    try {
        const userId = req.user._id;

        let limit = parseInt(req.query.limit) || 10;
        limit = Math.min(limit, 50);

        const {
            primaryCursor,
            discoveryCursor,
            mode = "primary",
        } = req.query;

        // 1. Get connection ids
        const connections = await ConnectionRequest
            .find({
                status: "accepted",
                $or: [
                    { fromUserId: userId },
                    { toUserId: userId },
                ],
            })
            .select(
                "fromUserId toUserId"
            )
            .lean();

        const connectionIds = connections.map((c) =>
            c.fromUserId.toString() ===
                userId.toString()
                ? c.toUserId
                : c.fromUserId
        );

        const primaryAuthorIds = [
            userId,
            ...connectionIds,
        ];

        let posts = [];

        let nextCursor = null;
        let hasMore = false;

        // PRIMARY FEED MODE
        if (mode === "primary") {
            const primaryQuery = {
                isDeleted: false,

                authorId: {
                    $in: primaryAuthorIds,
                },
            };

            if (primaryCursor) {
                Object.assign(
                    primaryQuery,
                    buildCursorQuery(primaryCursor)
                );
            }

            const primaryPosts =
                await Post.find(
                    primaryQuery
                )
                    .populate({
                        path: "authorId",
                        select:
                            "fullName photoUrl headline slug",
                    })
                    .sort({
                        createdAt: -1,
                        _id: -1,
                    })
                    .limit(limit + 1)
                    .lean();

            const primaryHasMore =
                primaryPosts.length >
                limit;

            const primaryResults =
                primaryHasMore
                    ? primaryPosts.slice(
                        0,
                        limit
                    )
                    : primaryPosts;

            posts.push(
                ...primaryResults
            );

            // Primary still has data
            if (primaryHasMore) {
                hasMore = true;

                const lastPost =
                    primaryResults[
                    primaryResults.length - 1
                    ];

                nextCursor = {
                    mode: "primary",

                    primary: {
                        createdAt:
                            lastPost.createdAt.toISOString(),
                        _id: lastPost._id,
                    },

                    discovery: null,
                };
            }

            // Primary exhausted
            // Fill with discovery posts
            else {
                const discoveryQuery = {
                    isDeleted: false,
                    authorId: {
                        $nin: primaryAuthorIds,
                    },
                };

                const discoveryPosts =
                    await Post.find(
                        discoveryQuery
                    )
                        .populate({
                            path: "authorId",
                            select:
                                "fullName photoUrl headline slug",
                        })
                        .sort({
                            createdAt: -1,
                            _id: -1,
                        })
                        .limit(limit + 1)
                        .lean();

                const discoveryHasMore =
                    discoveryPosts.length >
                    limit;

                const discoveryResults =
                    discoveryHasMore
                        ? discoveryPosts.slice(
                            0,
                            limit
                        )
                        : discoveryPosts;

                posts.push(
                    ...discoveryResults
                );

                hasMore =
                    discoveryHasMore;

                if (discoveryResults.length > 0) {
                    const lastPost =
                        discoveryResults[
                        discoveryResults.length - 1
                        ];

                    nextCursor = {
                        mode: "discovery",
                        primary: null,
                        discovery: {
                            createdAt:
                                lastPost.createdAt.toISOString(),
                            _id: lastPost._id,
                        },
                    };
                } else {
                    nextCursor = null;
                    hasMore = false;
                }
            }
        }

        // DISCOVERY MODE
        else {
            const discoveryQuery = {
                isDeleted: false,

                authorId: {
                    $nin: primaryAuthorIds,
                },
            };

            if (discoveryCursor) {
                Object.assign(
                    discoveryQuery,
                    buildCursorQuery(discoveryCursor)
                );
            }

            const discoveryPosts =
                await Post.find(
                    discoveryQuery
                )
                    .populate({
                        path: "authorId",
                        select:
                            "fullName photoUrl headline slug",
                    })
                    .sort({
                        createdAt: -1,
                        _id: -1,
                    })
                    .limit(limit + 1)
                    .lean();

            const discoveryHasMore =
                discoveryPosts.length >
                limit;

            const discoveryResults =
                discoveryHasMore
                    ? discoveryPosts.slice(
                        0,
                        limit
                    )
                    : discoveryPosts;

            posts.push(
                ...discoveryResults
            );

            hasMore =
                discoveryHasMore;

            if (
                discoveryHasMore &&
                discoveryResults.length > 0
            ) {
                const lastPost =
                    discoveryResults[
                    discoveryResults.length - 1
                    ];

                nextCursor = {
                    mode: "discovery",
                    primary: null,
                    discovery: {
                        createdAt:
                            lastPost.createdAt.toISOString(),
                        _id: lastPost._id,
                    },
                };
            } else {
                nextCursor = null;
            }
        }

        // Get likes
        const postIds = posts.map(
            (p) => p._id
        );

        let likes = [];

        if (postIds.length > 0) {
            likes = await Like.find({
                userId,
                postId: {
                    $in: postIds,
                },
            })
                .select("postId")
                .lean();
        }

        const likedSet = new Set(
            likes.map((l) =>
                l.postId.toString()
            )
        );

        // Format response
        const feed = posts.map(
            (post) => {
                const {
                    authorId,
                    ...rest
                } = post;

                return {
                    ...rest,
                    author: authorId,

                    isLiked:
                        likedSet.has(
                            post._id.toString()
                        ),
                };
            }
        );

        return res.status(200).json({
            success: true,
            count: feed.length,
            data: feed,
            hasMore,
            nextCursor,
        });
    } catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

module.exports = postRouter;