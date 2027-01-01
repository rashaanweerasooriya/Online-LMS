import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../services/api";
import { readCourseFlow } from "../services/courseFlowApi";

export default function useCourseFlow(path) {
  const { token } = useAuth();
  const [result, setResult] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return;

    const controller = new AbortController();
    readCourseFlow(path, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setResult({ path, token, version, data });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({
            path,
            token,
            version,
            error: getApiErrorMessage(error),
          });
        }
      });

    return () => controller.abort();
  }, [path, token, version]);

  const current =
    path &&
    result?.path === path &&
    result.token === token &&
    result.version === version
      ? result
      : null;

  return {
    data: current?.data,
    error: current?.error,
    loading: Boolean(path) && !current,
    reload: () => setVersion((value) => value + 1),
  };
}
