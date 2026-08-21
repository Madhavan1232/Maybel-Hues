"use client";

import { useState, useEffect, useCallback } from "react";

export function useCountdownError() {
  const [errorMessage, setErrorMessageRaw] = useState("");
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  useEffect(() => {
    if (remainingSeconds === null || remainingSeconds <= 0) return;

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev === null || prev <= 1) {
          setErrorMessageRaw("");
          return null;
        }
        const next = prev - 1;
        setErrorMessageRaw(`Please wait ${next} second${next === 1 ? "" : "s"} before requesting a new code.`);
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [remainingSeconds]);

  const setErrorMessage = useCallback((msg: string, retryAfter?: number) => {
    if (!msg) {
      setRemainingSeconds(null);
      setErrorMessageRaw("");
      return;
    }

    let seconds: number | null = null;
    if (typeof retryAfter === "number" && retryAfter > 0) {
      seconds = retryAfter;
    } else {
      const match = msg.match(/Please wait (\d+) second/i);
      if (match) {
        seconds = parseInt(match[1], 10);
      }
    }

    if (seconds && seconds > 0) {
      setRemainingSeconds(seconds);
      setErrorMessageRaw(`Please wait ${seconds} second${seconds === 1 ? "" : "s"} before requesting a new code.`);
    } else {
      setRemainingSeconds(null);
      setErrorMessageRaw(msg);
    }
  }, []);

  return [errorMessage, setErrorMessage] as const;
}
