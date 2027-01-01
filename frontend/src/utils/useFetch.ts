import { useEffect, useState } from "react";
import axiosInstance from "./axiosInstace";

interface FetchResult<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
  refetch: () => Promise<void>;
}

export function useFetch<T = any>(url: string, deps: any[] = []): FetchResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchData = async (controller?: AbortController) => {
    if (!url) return;
    setLoading(true);
    setError(null);

    try {
      const response = await axiosInstance.get<T>(url, {
        signal: controller?.signal, 
      });
      setData(response.data);
    } catch (err: any) {
      if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
        console.log("Fetch aborted:", url);
      } else {
        console.error("Fetch error:", err);
        setError(err.response?.data?.message || err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller);

    return () => {
      controller.abort();
    };
  }, [url, ...deps]);

  const refetch = async () => {
    const controller = new AbortController();
    await fetchData(controller);
  };

  return { data, error, loading, refetch };
}
