"use client";

import { useState, useCallback, useRef } from "react";

interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  duration: number | null;
  running: boolean;
}

export function useExecution() {
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const execute = useCallback(async (script: string) => {
    setResult({ stdout: "", stderr: "", exitCode: null, duration: null, running: true });
    abortRef.current = new AbortController();

    try {
      const res = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ script }),
        signal: abortRef.current.signal,
      });

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) throw new Error("No stream");

      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));

            if (data.type === "stdout") {
              setResult((prev) =>
                prev ? { ...prev, stdout: prev.stdout + data.content } : prev
              );
            } else if (data.type === "stderr") {
              setResult((prev) =>
                prev ? { ...prev, stderr: prev.stderr + data.content } : prev
              );
            } else if (data.type === "done") {
              setResult((prev) =>
                prev
                  ? { ...prev, exitCode: data.exitCode, duration: data.duration, running: false }
                  : prev
              );
            } else if (data.type === "error") {
              setResult((prev) =>
                prev ? { ...prev, stderr: data.content, running: false } : prev
              );
            }
          } catch {
            // Skip malformed SSE lines
          }
        }
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        setResult((prev) =>
          prev ? { ...prev, stderr: (error as Error).message, running: false } : prev
        );
      }
    }
  }, []);

  const kill = useCallback(() => {
    abortRef.current?.abort();
    setResult((prev) => (prev ? { ...prev, running: false } : prev));
  }, []);

  const clear = useCallback(() => setResult(null), []);

  return { result, execute, kill, clear };
}
