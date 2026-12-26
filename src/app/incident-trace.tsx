"use client";

import { useEffect, useRef, useState } from "react";

const uploadPath = ["Go API", "Outbox", "Kafka", "Worker"];
const traceNodes = ["Go API", "Kafka", "Outbox", "Worker"];
const steps = [
  { title: "Upload accepted", description: "Go API creates a job and records an outbox event.", status: "HTTP 202", warning: false },
  { title: "Kafka unavailable", description: "Publish fails. The job stays pending.", status: "PENDING", warning: true },
  { title: "Investigator cites the cause", description: "Failed outbox publish. No dispatch recorded.", status: "FINDING", warning: true },
  { title: "Same job completes", description: "Kafka returns. Workers process all three records.", status: "COMPLETED", warning: false },
];

export default function IncidentTrace() {
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current);
  }, []);

  function replay() {
    if (timer.current !== null) clearTimeout(timer.current);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActiveStep(steps.length);
      return;
    }

    function advance(step: number) {
      setActiveStep(step);
      if (step < steps.length) {
        timer.current = setTimeout(() => advance(step + 1), 720);
      } else {
        timer.current = null;
      }
    }

    advance(0);
  }

  const inProgress = activeStep !== null && activeStep < steps.length;
  const activeNode = activeStep === null ? undefined : traceNodes[activeStep];

  return (
    <figure className="trace" data-replaying={inProgress} aria-labelledby="trace-title">
      <figcaption id="trace-title">
        <span><span className="status-dot" aria-hidden="true" /> Kafka outage demo</span>
        <span className="live-label">LOCAL REPLAY</span>
      </figcaption>
      <div className="trace-body">
        <ol className="trace-route" aria-label="Upload path">
          {uploadPath.map(node => <li key={node} data-active={activeNode === node}>{node}</li>)}
        </ol>
        <div className="trace-meter" aria-hidden="true"><span style={{ width: activeStep === null ? "100%" : `${Math.min((activeStep + 1) / steps.length, 1) * 100}%` }} /></div>
        <ol className="replay-steps">
          {steps.map(({ title, description, status, warning }, index) => {
            const current = activeStep === index;
            const upcoming = activeStep !== null && index > activeStep;
            return (
              <li key={status} className={current ? "is-current" : upcoming ? "is-upcoming" : undefined}>
                <span className={warning ? "trace-dot warning" : "trace-dot"} aria-hidden="true" />
                <div><strong>{title}</strong><small>{description}</small></div>
                <code className={warning ? "warn" : undefined}>{status}</code>
              </li>
            );
          })}
        </ol>
        <div className="trace-footer">
          <button className="replay" type="button" onClick={replay}><span aria-hidden="true">↻</span> Replay trace</button>
          <a href="https://www.linkedin.com/feed/update/urn:li:activity:7542659073075503104/">Watch walkthrough <span aria-hidden="true">↗</span></a>
        </div>
        <p className="sr-only" role="status">
          {activeStep === steps.length ? "Replay complete. All three records were processed." : ""}
        </p>
      </div>
    </figure>
  );
}
