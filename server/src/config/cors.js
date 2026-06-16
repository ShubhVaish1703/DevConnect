const corsOptions = {
    origin: ["http://localhost:5173", process.env.FRONTEND_URL],
    credentials: true
};

module.exports = corsOptions;