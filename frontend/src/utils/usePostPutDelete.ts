import {isAxiosError} from "axios";
import { useState, useCallback } from "react";
import axiosInstance from "./axiosInstace";

interface RequestResult<T = unknown> {
  data: T | null;
  error: string | null;
  loading: boolean;
  success: boolean;
  execute: (body?: unknown, customUrl?: string) => Promise<void>;
}

export function usePostPutDelete<T = unknown>(
  method: "post" | "put" |  "delete",
  url: string
): RequestResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);

  const execute = useCallback(
    async (body?: unknown, customUrl?: string) => {
      const controller = new AbortController();
      setLoading(true);
      setError(null);
      setSuccess(false);

      try {
        const response = await axiosInstance.request<T>({
          method,
          url: customUrl || url,
          data: body,
          signal: controller.signal,
        });

        setData(response.data);
        setSuccess(true);
      } catch (cause) {
 const err = isAxiosError(cause) ? cause : {message:"Request failed",response:undefined,name:"Error",code:undefined};
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          console.log("Request aborted:", url);
        } else {
          console.error("Request error:", err);
          setError(err.response?.data?.message || err.message);
        }
      } finally {
        setLoading(false);
      }
    },
    [method, url]
  );

  return { data, error, loading, success, execute };
}
