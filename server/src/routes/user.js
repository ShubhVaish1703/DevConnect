const { userAuth } = require('../middlewares/auth');
const ConnectionRequest = require('../models/connectionRequest');
const User = require('../models/user');

const userRouter = require('express').Router();
const USER_SAFE_DATA = 'fullName firstName lastName photoUrl slug headline';

// to search other users
userRouter.get('/user/search', userAuth, async (req, res) => {
    try {
        const query = req.query.query?.trim();
        const page = Math.max(parseInt(req.query.page) || 1, 1);
        let limit = parseInt(req.query.limit) || 20;

        limit = limit > 100 ? 100 : limit;

        const user = req.user;

        if (!query) {
            throw new Error("Search query is required!")
        }

        const escapedQuery = query.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        const findQuery = {
            // Exclude the logged-in user from results
            _id: { $ne: user._id },
            $or: [
                {
                    firstName: {
                        $regex: escapedQuery,
                        $options: "i",
                    },
                },
                {
                    fullName: {
                        $regex: escapedQuery,
                        $options: "i",
                    },
                },
            ]
        };

        // count total searched users
        const totalUsers = await User.countDocuments(findQuery);

        const users = await User
            .find(findQuery)
            .select(USER_SAFE_DATA)
            .sort({ firstName: 1 })
            .skip((page - 1) * limit)
            .limit(limit);

        return res.status(200).json({
            success: true,
            total: totalUsers,
            totalPages: Math.ceil(totalUsers / limit),
            page,
            limit,
            count: users.length,
            data: users,
        });
    }
    catch (err) {
        res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

// get all my connection requests
userRouter.get('/user/requests/received', userAuth, async (req, res) => {
    try {
        const userId = req.user._id;
        const page = Math.max(parseInt(req.query.page) || 1, 1);
        let limit = parseInt(req.query.limit) || 20;
        limit = limit > 100 ? 100 : limit;

        const query = {
            toUserId: userId,
            status: "pending",
        };

        const total = await ConnectionRequest.countDocuments(query);

        const requests = await ConnectionRequest
            .find(query)
            .populate({
                path: 'fromUserId',
                select: USER_SAFE_DATA,
            })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);


        res.status(200).json({
            success: true,
            message: "Request fetched successfully!",
            totalPages: Math.ceil(total / limit),
            totalRequests: total,
            page,
            limit,
            count: requests.length,
            data: requests,
        });
    }
    catch (err) {
        res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

// get all my connections
userRouter.get('/user/connections', userAuth, async (req, res) => {
    try {
        const userId = req.user._id;
        const page = Math.max(parseInt(req.query.page) || 1, 1);
        let limit = parseInt(req.query.limit) || 20;
        limit = limit > 100 ? 100 : limit;

        const query = {
            $or: [
                {
                    fromUserId: userId,
                },
                {
                    toUserId: userId,
                }
            ],
            status: "accepted",
        };

        const total = await ConnectionRequest.countDocuments(query);

        const connections = await ConnectionRequest
            .find(query)
            .populate({
                path: 'fromUserId',
                select: USER_SAFE_DATA,
            })
            .populate({
                path: 'toUserId',
                select: USER_SAFE_DATA,
            })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        const data = connections.map((item) => {
            // if logged in user is receiver,
            // return sender user
            if (item.toUserId._id.toString() === userId.toString()) {
                return item.fromUserId;
            }
            // otherwise return receiver
            return item.toUserId;
        });

        res.status(200).json({
            success: true,
            message: "Connections fetched successfully!",
            totalPages: Math.ceil(total / limit),
            totalAcceptedConnections: total,
            page,
            limit,
            count: data.length,
            data,
        });
    }
    catch (err) {
        res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

// fetch other user based on slug and tell if the use is already connected, or request in pending state, or we can send request to that user
userRouter.get('/user/getProfile/:slug', userAuth, async (req, res) => {
    try {
        const { slug } = req.params;
        const userId = req.user._id;

        // 1. Find user
        const profileUser = await User
            .findOne({ slug, })
            .select(
                "fullName firstName lastName age gender about photoUrl skills slug headline"
            )
            .lean();

        if (!profileUser) {
            throw new Error("User not found!");
        }

        if (profileUser._id == userId.toString()) {
            throw new Error("User not found!");
        }

        // 2. Check connection with logged-in user
        const connection = await ConnectionRequest.findOne({
            $or: [
                {
                    fromUserId: userId,
                    toUserId:
                        profileUser._id,
                },
                {
                    fromUserId:
                        profileUser._id,
                    toUserId: userId,
                },
            ],
        }).lean();

        let connectionStatus = "can_send_request";

        if (connection) {
            if (connection.status === "accepted") {
                connectionStatus = "connected";
            } else if (connection.status === "pending") {
                connectionStatus =
                    connection.fromUserId.toString() ===
                        userId.toString()
                        ? "pending_sent"
                        : "pending_received";
            }
        }

        // 3. Get recent connections of this profile user
        const recentConnections =
            await ConnectionRequest.find({
                status: "accepted",
                $or: [
                    {
                        fromUserId:
                            profileUser._id,
                    },
                    {
                        toUserId:
                            profileUser._id,
                    },
                ],
            })
                .sort({ updatedAt: -1 })
                .limit(10)
                .populate({
                    path: "fromUserId",
                    select: "fullName photoUrl headline slug",
                })
                .populate({
                    path: "toUserId",
                    select: "fullName photoUrl headline slug",
                })
                .lean();

        // 4. Normalize "other user"
        const moreProfilesForYou = recentConnections
            .map((c) => {
                return c.fromUserId._id.toString() ===
                    profileUser._id.toString()
                    ? c.toUserId
                    : c.fromUserId;
            })
            .filter((u) => {
                const uid = u._id.toString();

                return (
                    uid !== profileUser._id.toString() &&
                    uid !== userId.toString()
                );
            });

        return res.status(200).json({
            success: true,
            data: {
                user: profileUser,
                connectionStatus,
                moreProfilesForYou,
                requestId: connection ? connection._id : null,
            },
        });
    }
    catch (err) {
        res.status(400).json({
            success: false,
            message: err.message,
        });
    }
})


module.exports = userRouter;