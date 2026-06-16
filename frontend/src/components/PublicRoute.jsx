import React from "react";
import { LoaderCircle } from 'lucide-react'
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

const PublicRoute = ({ children }) => {
    const { user, isAuthChecked } = useSelector(
        (store) => store.user
    );

    if (!isAuthChecked) {
        return (
            <div className="flex h-[90vh] items-center justify-center gap-2">
                <LoaderCircle className="animate-spin w-4 h-4" /> Loading...
            </div>
        );
    }

    // already logged in
    if (user) {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default PublicRoute;