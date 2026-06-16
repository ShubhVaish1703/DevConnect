const { GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const s3 = require("../config/s3");

// to generate signed urls
async function getViewUrl(key) {
    const command = new GetObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: key,
    });

    return await getSignedUrl(
        s3,
        command,
        {
            expiresIn: 3600, // 1 hour
        }
    );
}

// (async () => {
//     const url = await getViewUrl(
//         "uploads/users/6a1c0d47fd0939be9273d953/images/e8d97eb6-d938-4aab-bf2c-54eeeda6f8bd.jpeg"
//     );

//     console.log(url);
// })();

module.exports = { getViewUrl };

