import { useEffect, useState } from "react";
import axios from "axios";
import LoadingAnimation from "../components/loadingAnimation/LoadingAnimation";

const useFetch = (url) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loadingComponent, setLoadingComponent] = useState(
    <LoadingAnimation size="lg" color="blue" text="Loading data..." fullPage={true} />
  );

  // Create a custom axios instance with default configuration
  const api = axios.create({
    baseURL: "http://localhost:8800",
    withCredentials: true, // ✅ Ensures cookies (JWT) are sent
    timeout: 30000,
  });

  useEffect(() => {
    if (loading) {
      setLoadingComponent(
        <LoadingAnimation size="lg" color="blue" text="Loading data..." fullPage={true} />
      );
    } else {
      setLoadingComponent(null);
    }
  }, [loading]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    let isMounted = true;
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        const config = {
          signal: controller.signal,
          withCredentials: true,
        };

        const res = await api.get(url, config);

        if (isMounted) {
          setData(res.data);
          setLoading(false);
        }
      } catch (err) {
        if (err.name === "CanceledError" || err.name === "AbortError") return;

        if (isMounted) {
          const errorMessages = [];
          if (err.response?.data?.errors) {
            errorMessages.push(...err.response.data.errors.map((e) => e.message || e));
          } else if (err.response?.data?.message) {
            errorMessages.push(err.response.data.message);
          } else {
            errorMessages.push(err.message || "An error occurred");
          }
          setError(errorMessages);
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [url]);

  const reFetch = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await api.get(url, { withCredentials: true });
      setData(res.data);
      setLoading(false);
    } catch (err) {
      const errorMessages = [];
      if (err.response?.data?.errors) {
        errorMessages.push(...err.response.data.errors.map((e) => e.message || e));
      } else if (err.response?.data?.message) {
        errorMessages.push(err.response.data.message);
      } else {
        errorMessages.push(err.message || "An error occurred");
      }

      setError(errorMessages);
      setLoading(false);
    }
  };

  return { data, loading, error, reFetch, loadingComponent };
};

export default useFetch;
