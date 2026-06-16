const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const slugify = require("slugify");

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        index: true,
    },
    firstName: {
        type: String,
        required: true,
        minLength: 4,
        maxLength: 50,
        trim: true,
        index: true,
    },
    lastName: {
        type: String,
        index: true,
        trim: true,
    },
    emailId: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        validate(value) {
            if (!validator.isEmail(value)) {
                throw new Error("Invalid email address: " + value);
            }
        }
    },
    password: {
        type: String,
    },
    googleId: {
        type: String,
    },
    isGoogleUser: {
        type: Boolean,
        default: false,
    },
    age: {
        type: Number,
        min: 18,
    },
    gender: {
        type: String,
        enum: {
            values: ["male", "female", "others"],
            message: `{VALUE} is incorrect gender type!`,
        },
    },
    photoUrl: {
        type: String,
        default: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRiibOngFYog5Ri5UoFKH3CsHMOvomBLf4JAw&s',
    },
    headline: {
        type: String,
        default: "Hey! let connect.",
        trim: true,
    },
    about: {
        type: String,
        default: "this is the default about of the user!",
        trim: true,
    },
    skills: {
        type: [String],
    },
    slug: {
        type: String,
        unique: true,
        index: true,
    },
}, {
    timestamps: true,
});

// Auto-generate fullName before save
userSchema.pre('save', function () {
    this.fullName = `${this.firstName} ${this.lastName || ''}`.trim();
    if (!this.slug) {

        const baseSlug = slugify(this.fullName, {
            lower: true,
            strict: true,
            trim: true,
        });

        const suffix = this._id.toString().slice(-6);

        this.slug = `${baseSlug}-${suffix}`;
    }

});

userSchema.methods.getJWT = function () {
    const user = this;
    const token = jwt.sign(
        { _id: user._id, },
        process.env.JWT_SECRET, {
        expiresIn: '7d',
    });
    return token;
};

userSchema.methods.validatePassword = async function (password) {
    const user = this;
    const isTrue = await bcrypt.compare(password, user.password);
    return isTrue;
};


const User = mongoose.model("User", userSchema);
module.exports = User;