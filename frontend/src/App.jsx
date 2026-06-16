import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import { LoaderCircle } from "lucide-react";

import AuthProvider from "./components/AuthProvider";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import appStore from "./utils/appStore";
import ScrollToTop from "./components/ScrollToTop";
import Body from "./Pages/Body";

const Feed = lazy(() => import("./Pages/Feed/Feed"));
const Profile = lazy(() => import("./Pages/Profile/Profile"));
const Search = lazy(() => import("./Pages/Search/Search"));
const Requests = lazy(() => import("./Pages/Requests/Requests"));
const Connections = lazy(() => import("./Pages/Connections/Connections"));
const MyPosts = lazy(() => import("./Pages/MyPosts/MyPosts"));
const UserProfile = lazy(() => import("./Pages/UserProfile/UserProfile"));
const EditPost = lazy(() => import("./Pages/EditPost/EditPost"));
const CreatePost = lazy(() => import("./Pages/CreatePost/CreatePost"));
const Chats = lazy(() => import("./Pages/Chats/Chats"));
const ChatRoom = lazy(() => import("./Pages/Chats/ChatRoom"));
const Login = lazy(() => import("./Pages/Login/Login"));
const SignUp = lazy(() => import("./Pages/SignUp/SignUp"));

const PageLoader = () => (
  <div className="flex h-[90vh] items-center justify-center gap-2">
    <LoaderCircle className="animate-spin w-4 h-4" /> Loading...
  </div>
);

const withSuspense = (Component) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

function App() {
  return (
    <Provider store={appStore}>
      <Toaster />
      <BrowserRouter basename="/">
        <AuthProvider>
          <ScrollToTop />
          <Routes>
            <Route element={<Body />}>

              {/* Protected routes */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    {withSuspense(Feed)}
                  </ProtectedRoute>
                }
              />

              <Route
                path="/post/my-posts"
                element={
                  <ProtectedRoute>
                    {withSuspense(MyPosts)}
                  </ProtectedRoute>
                }
              />

              <Route
                path="/post/my-posts/edit/:postId"
                element={
                  <ProtectedRoute>
                    {withSuspense(EditPost)}
                  </ProtectedRoute>
                }
              />

              <Route
                path="/post/create"
                element={
                  <ProtectedRoute>
                    {withSuspense(CreatePost)}
                  </ProtectedRoute>
                }
              />

              <Route
                path="/search"
                element={
                  <ProtectedRoute>
                    {withSuspense(Search)}
                  </ProtectedRoute>
                }
              />

              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    {withSuspense(Profile)}
                  </ProtectedRoute>
                }
              />

              <Route
                path="/profile/:slug"
                element={
                  <ProtectedRoute>
                    {withSuspense(UserProfile)}
                  </ProtectedRoute>
                }
              />

              <Route
                path="/chats"
                element={
                  <ProtectedRoute>
                    {withSuspense(Chats)}
                  </ProtectedRoute>
                }
              />

              <Route
                path="/chats/:chatId"
                element={
                  <ProtectedRoute>
                    {withSuspense(ChatRoom)}
                  </ProtectedRoute>
                }
              />

              <Route
                path="/requests"
                element={
                  <ProtectedRoute>
                    {withSuspense(Requests)}
                  </ProtectedRoute>
                }
              />

              <Route
                path="/connections"
                element={
                  <ProtectedRoute>
                    {withSuspense(Connections)}
                  </ProtectedRoute>
                }
              />

              {/* Public routes */}
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    {withSuspense(Login)}
                  </PublicRoute>
                }
              />

              <Route
                path="/signup"
                element={
                  <PublicRoute>
                    {withSuspense(SignUp)}
                  </PublicRoute>
                }
              />

            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </Provider>
  );
}

export default App;