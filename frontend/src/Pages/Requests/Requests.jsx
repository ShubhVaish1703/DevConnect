import React, { useEffect, useState } from "react";
import axiosInstance from "../../utils/axios";
import toast from "react-hot-toast";
import { LoaderCircle } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";

import Pagination from "../../components/Pagination";
import RequestCard from "../../components/Requests/RequestCard";

const Requests = () => {
  const LIMIT = 30; // change to 30 after testing

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const pageFromUrl = Number(searchParams.get("page")) || 1;

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(pageFromUrl);
  const [totalPages, setTotalPages] = useState(1);

  const fetchRequests = async () => {
    try {
      setLoading(true);

      const res = await axiosInstance.get(
        `/user/requests/received?page=${page}&limit=${LIMIT}`,
      );

      const data = res?.data?.data || [];

      setRequests(data);
      setTotalPages(res?.data?.totalPages || 1);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to fetch requests");
      setRequests([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (status, requestId) => {
    try {
      await axiosInstance.patch(`/request/review/${status}/${requestId}`);

      toast.success(
        status === "accepted" ? "Request accepted" : "Request rejected",
      );

      const remainingOnPage = requests.length - 1;

      if (remainingOnPage === 0 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchRequests();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Action failed");
    }
  };

  useEffect(() => {
    setPage(pageFromUrl);
  }, [pageFromUrl]);

  useEffect(() => {
    navigate(`/requests?page=${page}`, { replace: true });
  }, [page]);

  useEffect(() => {
    fetchRequests();
  }, [page]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2 bg-slate-950 text-white">
        <LoaderCircle className="h-5 w-5 animate-spin" />
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-3 md:px-6 py-5 md:py-8 text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-12 gap-6">
        <aside className="col-span-3 hidden lg:block"></aside>

        <main className="col-span-12 lg:col-span-6">
          <h1 className="mb-6 text-lg md:text-xl font-semibold">Connection Requests</h1>

          {requests.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
              No pending requests.
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {requests.map((req) => (
                  <RequestCard
                    key={req._id}
                    request={req}
                    handleReview={handleReview}
                  />
                ))}
              </div>

              <Pagination
                page={page}
                setPage={setPage}
                totalPages={totalPages}
              />
            </>
          )}
        </main>

        <aside className="col-span-3 hidden lg:block"></aside>
      </div>
    </div>
  );
};

export default Requests;
