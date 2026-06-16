import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import axiosInstance from "../../utils/axios";
import Pagination from "../../components/Pagination";
import SearchResultCard from "../../components/Search/SearchResultCard";

const Search = () => {
  const LIMIT = 30;
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const query = searchParams.get("query");
  const pageFromUrl = Number(searchParams.get("page")) || 1;
  const [totalPages, setTotalPages] = useState(1);


  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(pageFromUrl);
  const [hasNextPage, setHasNextPage] = useState(false);

  const fetchSearchResults = async () => {
    try {
      setLoading(true);

      const res = await axiosInstance.get(
        `/user/search?query=${query}&page=${page}&limit=${LIMIT}`,
      );

      const data = res?.data?.data || [];

      setUsers(data);
      setHasNextPage(data.length === LIMIT);
      setTotalPages(res?.data?.totalPages || 1);
    } catch (err) {
      console.log(err);
      setUsers([]);
      setHasNextPage(false);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(pageFromUrl);
  }, [pageFromUrl]);

  useEffect(() => {
    if (!query) return;

    navigate(`/search?query=${query}&page=${page}`, { replace: true });
  }, [page]);

  useEffect(() => {
    if (query) {
      fetchSearchResults();
    }
  }, [query, page]);

  return (
    <div className="min-h-screen bg-slate-950 px-3 md:px-6 py-5 md:py-8 text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-12 gap-6">
        <aside className="col-span-3 hidden lg:block"></aside>

        <main className="col-span-12 lg:col-span-6">
          <h1 className="mb-6 text-lg md:text-xl font-semibold">
            Search Results
            {query && (
              <span className="ml-2 text-indigo-400">for "{query}"</span>
            )}
          </h1>

          {loading ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-800 bg-slate-900 p-8">
              <LoaderCircle className="h-5 w-5 animate-spin" />
              <p className="text-sm text-slate-400">Searching...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
              <p className="text-sm text-slate-400">No developers found.</p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {users.map((user) => (
                  <SearchResultCard key={user._id} user={user} />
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

export default Search;
