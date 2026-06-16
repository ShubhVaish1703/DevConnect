const express = require('express');
require('dotenv').config();
const cookieParser = require('cookie-parser');
const cors = require('cors')

const authRouter = require('./routes/auth')
const profileRouter = require('./routes/profile')
const userRouter = require('./routes/user');
const requestRouter = require('./routes/request');
const uploadsRouter = require('./routes/upload');
const { getViewUrl } = require('./utils/getViewUrl');
const postRouter = require('./routes/post');
const likesRouter = require('./routes/likes');
const commentRouter = require('./routes/comment');
const chatRouter = require('./routes/chat');
const corsOptions = require('./config/cors');

const app = express();
app.use(express.json());
app.use(cookieParser());

app.set("trust proxy", 1);

app.use(cors(corsOptions));

app.use('/', authRouter);
app.use('/', profileRouter);
app.use('/', userRouter);
app.use('/', requestRouter);
app.use('/', uploadsRouter);
app.use('/', postRouter);
app.use('/', likesRouter);
app.use('/', commentRouter);
app.use('/', chatRouter);

module.exports = app;