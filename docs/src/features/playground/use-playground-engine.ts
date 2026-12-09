import { createEffect, createSignal, onSettled } from "solid-js";
import type { HighlightRequest, HighlightResponse } from "./engine.worker";

export function usePlaygroundEngine(options: () => Omit<HighlightRequest, "id">) {
  const [highlighting, setHighlighting] = createSignal<Extract<HighlightResponse, { type: "highlight" }> | null>(
    null,
    { name: "playgroundHighlighting" },
  );
  const [result, setResult] = createSignal<Exclude<HighlightResponse, { type: "highlight" }> | null>(
    null,
    { name: "playgroundResult" },
  );
  const [pending, setPending] = createSignal<"highlight" | "output" | false>("highlight", {
    name: "playgroundPending",
  });
  const [activeWorker, setActiveWorker] = createSignal<Worker | undefined>(undefined, { name: "playgroundWorker" });
  let worker: Worker | undefined;
  let requestId = 0;

  const fail = (error: unknown) => {
    setHighlighting(null);
    setResult({
      type: "error",
      id: requestId,
      error: error instanceof Error ? error.message : String(error),
    });
    setPending(false);
  };

  const startWorker = () => {
    worker?.terminate();
    requestId++;

    let next: Worker;
    try {
      next = new Worker(new URL("./engine.worker.ts", import.meta.url), { type: "module" });
    } catch (error) {
      worker = undefined;
      setActiveWorker(undefined);
      fail(error);
      return;
    }

    worker = next;
    setActiveWorker(next);
    next.onmessage = ({ data }: MessageEvent<HighlightResponse>) => {
      if (worker !== next || data.id !== requestId) return;
      if (data.type === "highlight") {
        setHighlighting(data);
        setResult((previous) => previous?.type === "error" ? null : previous);
        setPending("output");
      } else if (data.type === "error") {
        fail(data.error);
      } else {
        setResult(data);
        setPending(false);
      }
    };
    next.onerror = (event) => {
      event.preventDefault();
      if (worker !== next) return;
      next.terminate();
      worker = undefined;
      setActiveWorker(undefined);
      fail(event.message || "The highlighting worker could not start.");
    };
  };

  onSettled(() => {
    startWorker();
    return () => {
      worker?.terminate();
      worker = undefined;
    };
  });

  createEffect(() => ({ active: activeWorker(), request: options() }), ({ active, request }) => {
    if (!active) return;

    const id = ++requestId;
    if (request.source.length > 100_000) {
      fail("Please keep the source under 100,000 characters.");
      return;
    }

    setPending("highlight");
    const timer = setTimeout(() => {
      const lineCount = request.source.split("\n").length;
      active.postMessage(
        {
          ...request,
          id,
          highlightedLines: request.highlightedLines.filter((line) => line <= lineCount),
        } satisfies HighlightRequest,
      );
    }, 25);

    return () => clearTimeout(timer);
  });

  return {
    highlighting,
    output: () => {
      const value = result();
      return value?.type === "output" ? value : null;
    },
    error: () => {
      const value = result();
      return value?.type === "error" ? value.error : null;
    },
    pending,
    retry: startWorker,
  };
}
