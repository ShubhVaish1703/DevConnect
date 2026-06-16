const { default: mongoose } = require('mongoose');
const validator = require('validator');

const validateSignUpData = (req) => {
    const { firstName, lastName, emailId, password } = req.body;

    if (!firstName || !lastName) {
        throw new Error("Name is not valid!");
    }
    else if (firstName.length < 4 || firstName.length > 50) {
        throw new Error("firstname should be 4-50 characters.")
    }
    else if (!emailId || !validator.isEmail(emailId)) {
        throw new Error("EmailId is not valid!");
    }
    else if (!password || !validator.isStrongPassword(password)) {
        throw new Error("Password is not strong!")
    }
}

const validateSignInData = (req) => {
    const { emailId, password } = req.body;

    if (!emailId || !validator.isEmail(emailId)) {
        throw new Error("EmailId is not valid!");
    }
    else if (!password) {
        throw new Error("Password is not strong!")
    }
};

const validateEditProfileData = (req) => {
    const ALLOWED_UPDATES = [
        // "firstName", "lastName",
        "photoUrl", "about", "gender", "age", "skills", "headline"
    ]

    const isUpdateAllowed = Object.keys(req.body).every(k =>
        ALLOWED_UPDATES.includes(k)
    );
    if (!isUpdateAllowed) {
        throw new Error("Update not allowed!");
    }

    if (req.body.headline != undefined) {
        if (req.body.headline.length > 100) {
            throw new Error("headline can have maximum 100 characters!")
        }
    }

    if (req.body.age !== undefined) {
        const age = Number(req.body.age);

        if (!Number.isInteger(age) || age < 18 || age > 100) {
            throw new Error("Minimum age is 18!");
        }
    }
};

const validateRequestSendData = (req) => {
    const fromUserId = req.user._id;
    const toUserId = req.params.toUserId;

    // valid mongodb Id
    if (!mongoose.isValidObjectId(toUserId)) {
        throw new Error('User not found!');
    }

    // prevent self request
    if (fromUserId.toString() === toUserId) {
        throw new Error("Cannot send request to youself!");
    }
};

const validateRequestReviewData = (req) => {
    const requestId = req.params.requestId;
    const status = req.params.status;

    const allowedStatus = ["accepted", "rejected"];

    if (!allowedStatus.includes(status)) {
        throw new Error("Invalid status type!");
    }

    // valid mongodb Id
    if (!mongoose.isValidObjectId(requestId)) {
        throw new Error('Request not found!');
    }
};

const validateCreatePostData = (req) => {
    const ALLOWED = ["description", "images"];

    // 1. allow only valid fields
    const isAllowed = Object.keys(req.body).every((k) =>
        ALLOWED.includes(k)
    );

    if (!isAllowed) {
        throw new Error("Invalid fields in request body!");
    }

    const { description, images } = req.body;

    // normalize values
    const hasDescription = typeof description === "string" && description.trim().length > 0;
    const hasImages = Array.isArray(images) && images.length > 0;

    // 2. enforce: at least one must exist
    if (!hasDescription && !hasImages) {
        throw new Error("Post must contain either description or images!");
    }

    // 3. validate description
    if (description && typeof description !== "string") {
        throw new Error("Description must be a string!");
    }

    if (description && description.length > 3000) {
        throw new Error("Description cannot exceed 3000 characters!");
    }

    // 4. validate images
    if (images) {
        if (!Array.isArray(images)) {
            throw new Error("Images must be an array!");
        }

        if (images.length > 10) {
            throw new Error("Maximum 10 images allowed!");
        }
    }
};

const validateUpdatePostData = (req) => {
    const postId = req.params.postId;

    // 1. validate postId
    if (!mongoose.isValidObjectId(postId)) {
        throw new Error("Invalid Post ID!");
    }

    const ALLOWED = ["description", "images"];

    // 2. check only allowed fields
    const isAllowed = Object.keys(req.body).every((k) =>
        ALLOWED.includes(k)
    );

    if (!isAllowed) {
        throw new Error("Invalid fields in request body!");
    }

    const { description, images } = req.body;

    // 3. normalize
    const hasDescription =
        typeof description === "string" && description.trim().length > 0;

    const hasImages =
        Array.isArray(images) && images.length > 0;

    // 4. enforce business rule: post cannot be empty
    if (!hasDescription && !hasImages) {
        throw new Error("Post must contain either description or images!");
    }

    // 5. validate description
    if (description !== undefined) {
        if (typeof description !== "string") {
            throw new Error("Description must be a string!");
        }

        if (description.length > 3000) {
            throw new Error("Description cannot exceed 3000 characters!");
        }
    }

    // 6. validate images
    if (images !== undefined) {
        if (!Array.isArray(images)) {
            throw new Error("Images must be an array!");
        }

        if (images.length > 10) {
            throw new Error("Maximum 10 images allowed!");
        }

        const invalidImage = images.some(img => typeof img !== "string");

        if (invalidImage) {
            throw new Error("Each image must be a string URL!");
        }
    }
};

module.exports = {
    validateSignUpData,
    validateSignInData,
    validateEditProfileData,
    validateRequestSendData,
    validateRequestReviewData,
    validateCreatePostData,
    validateUpdatePostData
}