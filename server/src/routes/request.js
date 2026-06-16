const { default: mongoose } = require("mongoose");
const { userAuth } = require("../middlewares/auth");
const ConnectionRequest = require("../models/connectionRequest");
const User = require("../models/user");
const { validateRequestSendData, validateRequestReviewData } = require("../utils/validation");
const requestRouter = require("express").Router();

requestRouter.post("/request/send/:toUserId", userAuth, async (req, res) => {
    try {
        validateRequestSendData(req);

        const fromUserId = req.user._id;
        const toUserId = req.params.toUserId;

        if (fromUserId.equals(toUserId)) {
            throw new Error(
                "Cannot send connection request to yourself!"
            );
        }

        // check if user exists 
        const toUser = await User.findById(toUserId).select("firstName");;
        if (!toUser) {
            throw new Error("User not found!");
        }

        // check esisting connection Request
        const existingConnectionRequest = await ConnectionRequest.findOne({
            $or: [
                {
                    fromUserId,
                    toUserId,
                },
                {
                    fromUserId: toUserId,
                    toUserId: fromUserId,
                },
            ],
        });

        if (existingConnectionRequest) {
            throw new Error(`Connection request already exists (${existingConnectionRequest.status})`);
        }

        // create new request
        const connectionRequest = new ConnectionRequest({
            fromUserId,
            toUserId,
            status: "pending",
        })

        await connectionRequest.save();
        res.status(201).json({
            success: true,
            message: `Connection Request sent to ${toUser.firstName}!`,
        })
    }
    catch (err) {
        res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

requestRouter.patch('/request/review/:status/:requestId', userAuth, async (req, res) => {
    try {
        validateRequestReviewData(req);
        const userId = req.user._id;
        const requestId = req.params.requestId;
        const status = req.params.status;

        // check if the request exists and is in pending state
        const request = await ConnectionRequest.findOne({
            _id: requestId,
            toUserId: userId,
            status: 'pending',
        });
        if (!request) {
            throw new Error("Request not found!");
        }

        if (status === "rejected") {
            await ConnectionRequest.findByIdAndDelete(requestId);

            return res.status(200).json({
                success: true,
                message: "Request has been rejected!",
            });
        }

        request.status = "accepted";
        const updatedRequest = await request.save();

        res.status(200).json({
            success: true,
            message: `Request has been accepted !`,
            data: updatedRequest,
        })
    }
    catch (err) {
        res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

requestRouter.patch("/request/remove-connection/:userId", userAuth, async (req, res) => {
    try {
        const currentUserId = req.user._id;
        const otherUserId = req.params.userId;

        if (!mongoose.isValidObjectId(otherUserId)) {
            throw new Error("Invalid user!");
        }

        // find existing accepted connection
        const connection = await ConnectionRequest.findOne({
            status: "accepted",
            $or: [
                {
                    fromUserId: currentUserId,
                    toUserId: otherUserId,
                },
                {
                    fromUserId: otherUserId,
                    toUserId: currentUserId,
                },
            ],
        });

        if (!connection) {
            return res.status(404).json({
                success: false,
                message: "No connection exists",
            });
        }

        await ConnectionRequest.deleteOne({ _id: connection._id });

        return res.status(200).json({
            success: true,
            message: "Connection removed successfully",
        });
    } catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

module.exports = requestRouter