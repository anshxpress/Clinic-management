import {isAxiosError} from "axios";
import { useCallback, useEffect, useState } from "react";
import axiosInstance from "./axiosInstace";

interface FetchResult<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
  refetch: () => Promise<void>;
}

export function useFetch<T = unknown>(url: string): FetchResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchData = useCallback(async (controller?: AbortController) => {
    if (!url) return;
    setLoading(true);
    setError(null);

    try {
      const response = await axiosInstance.get<T>(url, {
        signal: controller?.signal, 
      });
      if(!controller?.signal.aborted)setData(response.data);
    } catch (cause) {
 const err = isAxiosError(cause) ? cause : {message:"Request failed",response:undefined,name:"Error",code:undefined};
      if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
        console.log("Fetch aborted:", url);
      } else {
        console.error("Fetch error:", err);
        setError(err.response?.data?.message || err.message);
      }
    } finally {
      if(!controller?.signal.aborted)setLoading(false);
    }
  },[url]);

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller);

    return () => {
      controller.abort();
    };
  }, [fetchData]);

  const refetch = async () => {
    const controller = new AbortController();
    await fetchData(controller);
  };

  return { data, error, loading, refetch };
}
