const mongoose = require('mongoose');

const connectionRequestSchema = new mongoose.Schema({
    fromUserId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
        index: true,
    },
    toUserId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    status: {
        type: String,
        required: true,
        enum: {
            values: ["pending", "accepted", "rejected"],
            message: `{VALUE} is incorrect status type!`,
        }
    }
}, {
    timestamps: true,
});

connectionRequestSchema.index(
    { fromUserId: 1, toUserId: 1 },
    { unique: true }
);

connectionRequestSchema.index({
    toUserId: 1,
    status: 1,
});

connectionRequestSchema.pre("save", function () {
    const connectionRequest = this;

    if (connectionRequest.fromUserId.equals(connectionRequest.toUserId)) {
        throw new Error("Cannot send connection request to youself!");
    }
});

const ConnectionRequest = mongoose.model("ConnectionRequest", connectionRequestSchema);
module.exports = ConnectionRequest;