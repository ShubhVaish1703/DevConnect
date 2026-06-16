import React, { useEffect, useState } from "react";
import axiosInstance from "../../utils/axios";
import { LoaderCircle } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";

import Pagination from "../../components/Pagination";
import ConnectionCard from "../../components/Connections/ConnectionCard";

const Connections = () => {
  const LIMIT = 30; // change to 30 after testing

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const pageFromUrl = Number(searchParams.get("page")) || 1;

  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(pageFromUrl);
  const [totalPages, setTotalPages] = useState(1);

  const fetchConnections = async () => {
    try {
      setLoading(true);

      const res = await axiosInstance.get(
        `/user/connections?page=${page}&limit=${LIMIT}`,
      );

      const data = res?.data?.data || [];

      setConnections(data);
      setTotalPages(res?.data?.totalPages || 1);
    } catch (err) {
      console.log(err);
      setConnections([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(pageFromUrl);
  }, [pageFromUrl]);

  useEffect(() => {
    navigate(`/connections?page=${page}`, { replace: true });
  }, [page]);

  useEffect(() => {
    fetchConnections();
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
          <h1 className="mb-6 text-lg md:text-xl font-semibold">My Connections</h1>

          {connections.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400">
              No connections yet.
            </div>
          ) : (
            <>
              <div className="grid gap-4">
                {connections.map((user) => (
                  <ConnectionCard key={user._id} user={user} />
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

export default Connections;
