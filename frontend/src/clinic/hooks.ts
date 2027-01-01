import { useCallback, useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";
import api from "../utils/axiosInstace";
export const today = () =>
  new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
export const role = () => sessionStorage.getItem("userType") || "";
export const can = (...roles: string[]) =>
  role() === "admin" || roles.includes(role());
export const currency = (n: string | number) =>
  Number(n).toLocaleString("en-IN", { style: "currency", currency: "INR" });
export function message(err: unknown) {
  return isAxiosError(err)
    ? err.response?.data?.message || err.message
    : "Unable to complete this action";
}
export function useAction() {
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  async function run(job: () => Promise<unknown>, notice = "Saved") {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await job();
      if (notice) toast.success(notice);
    } catch (err) {
      toast.error(message(err));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return { busy, run };
}
export function useResource<T>(url: string) {
  const [current, setCurrent] = useState<{ url: string; data: T } | null>(null);
  const [error, setError] = useState("");
  const [count, setCount] = useState(0);
  const reload = useCallback(() => setCount((n) => n + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    setError("");
    if (url)
      api
        .get<T>(url, { signal: controller.signal })
        .then((r) => {
          if (!controller.signal.aborted) setCurrent({ url, data: r.data });
        })
        .catch((e) => {
          if (!controller.signal.aborted) {
            setError(message(e));
            setCurrent(null);
          }
        });
    return () => controller.abort();
  }, [url, count]);
  return { data: current?.url === url ? current.data : null, reload, error };
}
