<div align="center">

# 🔗 DevConnect

### *Where Developers Meet, Connect & Collaborate*

A modern full-stack developer networking platform for professionals to connect, collaborate, and grow together.

🌐 **Live Demo:** [devconnect.shubhdev.xyz](https://devconnect.shubhdev.xyz)

</div>

---

## ✨ Features

| Feature | Description |
|--------|-------------|
| 🔐 **Authentication** | Email/password login + Google OAuth support |
| 👤 **Developer Profiles** | Headline, bio, skills, age, gender & profile image |
| 📋 **Post Feed** | Rich media posts with inline comments & likes |
| 🔍 **User Search** | Search developers and view public profiles |
| 🤝 **Connection Requests** | Send, receive & manage connection requests |
| 💬 **Real-time Chat** | Instant messaging via Socket.IO |
| 🖼️ **Media Uploads** | Secure file uploads via AWS S3 signed URLs |
| 📱 **Responsive UI** | Seamless experience across all devices |

---

## 🛠️ Tech Stack

**Frontend:**
- ⚛️ React.js + Vite
- 🔀 React Router DOM
- 🗃️ Redux Toolkit + React Query
- 🎨 Tailwind CSS
- 📡 Axios

**Backend:**
- 🟢 Node.js + Express.js
- 🍃 MongoDB + Mongoose
- 🔑 JWT + Cookie-based session handling
- 🔒 bcrypt + Google OAuth
- 🔌 Socket.IO (Real-time Chat)

**Cloud & DevOps:**
- 🪣 AWS S3 — Media & file storage (signed URL uploads)
- 🌩️ AWS CloudFront — CDN for fast asset delivery
- 🖥️ AWS EC2 — Backend server hosting
- 🌐 Nginx — Reverse proxy & SSL termination
- 🐙 Git & GitHub — Version control

---

## 📁 Project Structure

```
DevConnect/
├── frontend/                   # ⚛️ React client
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/              # Route-level pages
│   │   ├── utils/
│   │   │   ├── axios.js        # Axios API client
│   │   │   ├── constants.js    # BASE_URL, VITE_CLOUDFRONT_URL
│   │   │   └── socket.js       # Socket.IO client helper
│   │   └── ...
│   └── package.json
├── server/                     # 🟢 Express API
│   ├── src/
│   │   ├── config/
│   │   │   └── cors.js         # CORS allow list
│   │   ├── models/             # Mongoose schemas
│   │   ├── routes/             # API route handlers
│   │   ├── sockets/            # Socket.IO logic
│   │   ├── middleware/         # Auth & error middleware
│   │   └── app.js              # App entry point
│   ├── routes.md               # Backend API documentation
│   └── package.json
├── todo.js
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- AWS account with S3 bucket + CloudFront distribution
- Google OAuth Client ID
- npm or yarn

### 1️⃣ Clone the repository

```bash
git clone https://github.com/ShubhVaish1703/DevConnect.git
cd DevConnect
```

### 2️⃣ Set up the backend

```bash
cd server
npm install
```

Create a `.env` file in `server/`:

```env
PORT=5000
DATABASE_URL=mongodb://localhost:27017/devconnect
JWT_SECRET=your_jwt_secret
GOOGLE_CLIENT_ID=your_google_client_id
AWS_REGION=your_aws_region
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_BUCKET_NAME=your_aws_bucket_name
FRONTEND_URL=http://localhost:5173
```

```bash
npm run dev
```

### 3️⃣ Set up the frontend

```bash
cd ../frontend
npm install
npm run dev
```

> App runs at `http://localhost:5173`

> ⚠️ Update `BASE_URL` and `VITE_CLOUDFRONT_URL` in `frontend/src/utils/constants.js` if you deploy to custom hosts.

---

## 🌍 Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Port for the Express server |
| `DATABASE_URL` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWT tokens |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `AWS_REGION` | AWS region (e.g. `ap-south-1`) |
| `AWS_ACCESS_KEY_ID` | AWS IAM access key |
| `AWS_SECRET_ACCESS_KEY` | AWS IAM secret key |
| `AWS_BUCKET_NAME` | S3 bucket name for file storage |
| `FRONTEND_URL` | Frontend origin URL for CORS |

---

## 📜 Available Scripts

**Frontend** (from `frontend/`):

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite development server |
| `npm run build` | Build the production bundle |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint checks |

**Backend** (from `server/`):

| Script | Description |
|--------|-------------|
| `npm run dev` | Start server with nodemon (hot reload) |
| `npm start` | Start server with Node.js |

---

## 🔌 API Routes

Full API documentation is available in [`server/routes.md`](server/routes.md). Key endpoints:

| Method | Route | Description |
|--------|-------|-------------|
| `POST` | `/signup` | Register a new user |
| `POST` | `/login` | Login user |
| `POST` | `/logout` | Logout user |
| `GET` | `/profile` | Get current user profile |
| `PATCH` | `/profile/edit` | Update profile |
| `GET` | `/user/search` | Search user profiles |
| `GET` | `/user/getProfile/:slug` | View a public profile |

---

## 📸 Screenshots

### 🔐 Login
![Login](assets/screenshots/Login.png)

### 📋 Feed
![Feed](assets/screenshots/Feed.png)

### 👤 Profile
![Profile](assets/screenshots/Profile.png)

### 💬 Chat
![Chat](assets/screenshots/Chat.png)

---

## 🔄 Common Workflow

1. Register or login (email/password or Google)
2. Edit your profile and add skills
3. Create posts with text or images
4. Search professionals and send connection requests
5. Chat with connected users in real time

---

## 🤝 Contributing

We welcome contributions from the community! 🎉

1. **Fork** this repository
2. **Create** a branch: `git checkout -b feature/your-feature-name`
3. **Commit** your changes: `git commit -m "Add: your feature"`
4. **Push** to the branch: `git push origin feature/your-feature-name`
5. **Open** a Pull Request

Please keep changes focused, add comments where needed, and update related documentation.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

## 👨‍💻 Authors

| Name | GitHub |
|------|--------|
| **Shubh Vaish** | [@ShubhVaish1703](https://github.com/ShubhVaish1703) |
| **Shivam Pilania** | [@shivampilania07](https://github.com/shivampilania07) |

---

<div align="center">

⭐ **If you find this project helpful, please give it a star!** ⭐

</div>
