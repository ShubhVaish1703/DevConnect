import React from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { LoaderCircle } from 'lucide-react'

const ProtectedRoute = ({ children }) => {
    const { user, isAuthChecked } = useSelector(
        (store) => store.user
    );

    // wait until auth check finishes
    if (!isAuthChecked) {
        return (
            <div className="flex h-[90vh] items-center justify-center gap-2">
                <LoaderCircle className="animate-spin w-4 h-4" /> Loading...
            </div>
        );
    }

    // not logged in
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default ProtectedRoute;