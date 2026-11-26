"use client";

import { useState, useCallback, useMemo } from "react";
import { debounce } from "@/utils/helpers";

export const useTableParams = (initialParams = {}) => {
  const [params, setParams] = useState({
    page: 1,
    limit: 10,
    search: "",
    ...initialParams
  });

  const [debouncedSearch, setDebouncedSearch] = useState(params.search);

  // Debounce search input to avoid too many API calls
  const updateDebouncedSearch = useMemo(
    () => debounce((value) => setDebouncedSearch(value), 500),
    []
  );

  const handleSearch = useCallback((e) => {
    const value = e.target.value;
    setParams((prev) => ({ ...prev, search: value, page: 1 }));
    updateDebouncedSearch(value);
  }, [updateDebouncedSearch]);

  const handleFilter = useCallback((key, value) => {
    setParams((prev) => ({ ...prev, [key]: value, page: 1 }));
  }, []);

  const handlePageChange = useCallback((newPage) => {
    setParams((prev) => ({ ...prev, page: newPage }));
  }, []);

  const handleLimitChange = useCallback((newLimit) => {
    setParams((prev) => ({ ...prev, limit: newLimit, page: 1 }));
  }, []);

  // Use this for the API call to get the current state including debounced search
  const queryParams = useMemo(() => ({
    ...params,
    search: debouncedSearch
  }), [params, debouncedSearch]);

  return {
    params,
    queryParams,
    handleSearch,
    handleFilter,
    handlePageChange,
    handleLimitChange,
    setParams
  };
};
