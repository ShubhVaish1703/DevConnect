const uploadsRouter = require("express").Router();

const { PutObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { validateFile, generateFileKey } = require("../utils/fileUpload");
const s3 = require("../config/s3");
const { userAuth } = require("../middlewares/auth");

uploadsRouter.post("/upload-url", userAuth, async (req, res) => {
    try {
        const { fileName, contentType, size } = req?.body;
        const userId = req.user._id;

        if (!fileName || !contentType || !size) {
            throw new Error(
                "fileName, contentType and size are required."
            );
        }

        const { type } = validateFile({
            fileName,
            contentType,
            size,
        });

        const key = generateFileKey({
            originalFileName: fileName,
            type,
            userId,
        });

        const command = new PutObjectCommand({
            Bucket: process.env.AWS_BUCKET_NAME,
            Key: key,
            ContentType: contentType,
        });

        const uploadUrl = await getSignedUrl(
            s3,
            command,
            {
                expiresIn: 300, // 5 mins
            }
        );

        // const mediaUrl =
        //     `${process.env.CLOUDFRONT_URL}/${key}`;

        res.status(200).json({
            success: true,
            data: {
                uploadUrl,
                key,
                type,
            },
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

module.exports = uploadsRouter;

// to do:
// while updating a resource, make sure you delete the previous resource from s3, only after the new resource is saved,
// we can use delete immediately, or add cron jobs;

// update file using binary data