const profileRouter = require('express').Router();
const User = require('../models/user');
const { userAuth } = require('../middlewares/auth');
const { validateEditProfileData } = require('../utils/validation');

// get user profile
profileRouter.get('/profile', userAuth, async (req, res) => {
    try {
        const { user } = req;
        if (!user) {
            throw new Error("User does not exist!")
        }

        res.status(200).json({
            success: true,
            message: 'Profile fetched successfully!',
            data: user,
        })
    }
    catch (err) {
        res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

// update data of the user
profileRouter.patch('/profile/edit', userAuth, async (req, res) => {
    try {
        validateEditProfileData(req);
        const user = req.user;
        const data = req.body;

        Object.keys(data).forEach((key) => {
            user[key] = data[key];
        });

        await user.save();

        res.status(200).json({
            success: true,
            message: 'User updated successfully!',
            data: {
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                fullName: user.fullName,
                emailId: user.emailId,
                photoUrl: user.photoUrl,
                about: user.about,
                headline: user.headline,
                age: user.age,
                gender: user.gender,
                skills: user.skills,
            }
        });
    }
    catch (err) {
        res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

// todo : update password
profileRouter.patch('/profile/password', async (req, res) => {

});

module.exports = profileRouter; 