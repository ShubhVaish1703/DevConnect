const authRouter = require('express').Router();
const User = require('../models/user');
const { validateSignUpData, validateSignInData } = require('../utils/validation');
const bcrypt = require('bcrypt');
const cookieParser = require('cookie-parser');
const { userAuth } = require('../middlewares/auth');
const verifyGoogleToken = require('../utils/verifyGoogleToken');

// sign up the user
authRouter.post('/signup', async (req, res) => {
    try {
        // Validation of Data
        validateSignUpData(req);
        const { emailId, password, firstName, lastName } = req.body;

        // Check if email already exists
        const existingUser = await User.findOne({ emailId });

        // CASE : Google user trying password login
        if (existingUser && (existingUser.isGoogleUser && !existingUser.password)) {
            throw new Error("This account uses Google login. Please continue with Google.")
        }

        if (existingUser) {
            throw new Error("Email already registered!");
        }

        // Encrypt the password
        const enPassword = await bcrypt.hash(password, 10);
        const user = new User({
            firstName,
            lastName,
            emailId,
            password: enPassword,
        })

        await user.save();
        const token = await user.getJWT();

        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "none",
            secure: true,
            path: "/", // IMPORTANT (add this)
            expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
        });


        // Send only safe user data
        const safeUser = {
            _id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            fullName: user.fullName,
            emailId: user.emailId,
            photoUrl: user.photoUrl,
            about: user.about,
            headline: user.headline,
            skills: user.skills,
            gender: user.gender,
            age: user.age,
            slug: user.slug,
            createdAt: user.createdAt,
        };

        res.status(201).json({
            success: true,
            message: "Signed up successfully!",
            data: safeUser,
        });
    }
    catch (err) {
        res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

// sign in the user
authRouter.post('/login', async (req, res) => {
    try {
        validateSignInData(req);
        const { emailId, password } = req.body;
        const user = await User.findOne({ emailId });
        if (!user) {
            throw new Error("Invalid credentials!");
        }

        // CASE : Google user trying password login
        if (user.isGoogleUser && !user.password) {
            throw new Error("This account only uses Google login. Please continue with Google.")
        }

        const isTrue = await user.validatePassword(password);
        if (!isTrue) {
            throw new Error("Invalid credentials!");
        }

        const token = await user.getJWT();

        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "none",
            secure: true,
            path: "/", // IMPORTANT (add this)
            expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
        });

        // Send only safe user data
        const safeUser = {
            _id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            fullName: user.fullName,
            emailId: user.emailId,
            photoUrl: user.photoUrl,
            about: user.about,
            skills: user.skills,
            gender: user.gender,
            headline: user.headline,
            age: user.age,
            slug: user.slug,
            createdAt: user.createdAt,
        };

        res.status(200).json({
            success: true,
            message: "logged in successfully!",
            data: safeUser,
        });
    }
    catch (err) {
        res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});

// logout the user
authRouter.post('/logout', async (req, res) => {
    res.cookie("token", null, {
        httpOnly: true,
        expires: new Date(0),
        secure: true,
        sameSite: "none",
        path: "/",
    });
    res.status(200).json({
        success: true,
        message: 'Logout successful!',
    })
});

// google login route
authRouter.post("/auth/google", async (req, res) => {
    try {
        const { token } = req.body;

        if (!token) {
            throw new Error(
                "Google token missing"
            );
        }

        const payload =
            await verifyGoogleToken(token);

        const {
            email,
            given_name,
            family_name,
            picture,
            sub,
            name
        } = payload;

        let user = await User.findOne({
            emailId: email,
        });

        const nameParts = (name || "").split(" ");
        const firstName = nameParts[0] || given_name || "User";
        const lastName = nameParts.slice(1).join(" ") || family_name || "";

        // Existing user
        if (!user) {
            user = await User.create({
                firstName,
                lastName,
                emailId: email,
                photoUrl: picture,
                googleId: sub,
                isGoogleUser: true,
            });
        }
        else {
            user.googleId = sub;
            user.isGoogleUser = true;

            await user.save();
        }

        const jwtToken = await user.getJWT();

        res.cookie("token", jwtToken, {
            httpOnly: true,
            sameSite: "none",
            secure: true,
            path: "/", // IMPORTANT (add this)
            expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
        });

        // Send only safe user data
        const safeUser = {
            _id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            fullName: user.fullName,
            emailId: user.emailId,
            photoUrl: user.photoUrl,
            about: user.about,
            headline: user.headline,
            skills: user.skills,
            gender: user.gender,
            age: user.age,
            slug: user.slug,
            createdAt: user.createdAt,
        };

        res.status(200).json({
            success: true,
            message: "logged in successfully!",
            data: safeUser,
        });
    } catch (err) {
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }
});


module.exports = authRouter;