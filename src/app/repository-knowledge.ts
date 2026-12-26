export type Project = "processor" | "incident" | "triage";

type Source = { label: string; href: string };

type Entry = {
  project: Project;
  topics: string[];
  answer: string;
  sources: Source[];
};

const github = "https://github.com/learning-developer555";
const processor = `${github}/go-distributed-file-processor`;
const incident = `${github}/incident-investigator`;
const triage = `${github}/go-healthcare-denial-triage`;

export const suggestedQuestions = [
  "What happens when Kafka goes down?",
  "Why use a Go runbook over an AI agent?",
  "How does claim denial triage work?",
];

export const projects: Record<Project, string[]> = {
  processor: ["distributed file processor", "file processor", "zip processor", "file ingestion"],
  incident: ["incident investigator", "incident investigation", "investigator", "runbook", "render queue"],
  triage: ["claim denial triage", "denial triage", "triage", "healthcare", "claim denial"],
};

const entries: Entry[] = [
  {
    project: "processor",
    topics: ["kafka outage", "kafka goes down", "kafka down", "kafka is down", "kafka is offline", "kafka offline", "broker unavailable", "broker outage", "offline", "down", "outage", "transactional outbox", "outbox", "202", "pending", "retry"],
    answer: "The Go API stores the ZIP and commits the job and its outbox event together in PostgreSQL before returning HTTP 202. If Kafka is offline, the publisher keeps the event and retries. In the outage demo, the investigator cites the failed publish and missing dispatch. When Kafka comes back, workers complete the same job.",
    sources: [
      { label: "Transactional outbox design", href: `${processor}/blob/main/docs/transactional-outbox.md` },
      { label: "Outage and recovery demo", href: `${incident}#watch-an-upload-stall-and-recover` },
    ],
  },
  {
    project: "processor",
    topics: ["why kafka", "use kafka", "kafka", "kafka dispatch", "decouple", "asynchronous", "redelivery", "deduplicate", "duplicate message", "at least once", "exactly once"],
    answer: "Kafka carries the upload event from the publisher to the dispatch consumer, so the HTTP API can accept a job without waiting for background work. The consumer records dispatch before committing its offset. Delivery is at least once, and redelivery preserves the existing dispatch record and active worker lease.",
    sources: [{ label: "Kafka dispatch design", href: `${processor}/blob/main/docs/kafka-consumer.md` }],
  },
  {
    project: "processor",
    topics: ["worker lease", "leases", "lease", "heartbeat", "worker crash", "stale worker", "worker", "concurrency"],
    answer: "Workers claim jobs in PostgreSQL using row locks and a time-limited lease. They renew that lease with heartbeats. When a worker crashes, another can claim the job after expiry. The lease token prevents the earlier worker from writing after ownership changes.",
    sources: [{ label: "File Processor architecture", href: `${processor}#architecture` }],
  },
  {
    project: "processor",
    topics: ["throughput", "records per second", "performance", "28k", "benchmark", "120000", "120 000"],
    answer: "On a local 120,000-record workload, throughput rose from 20,634 to 27,970 records per second when going from one worker process to two. The performance guide documents the workload and how to reproduce the measurement.",
    sources: [{ label: "Reproducible performance guide", href: `${processor}/blob/main/docs/performance.md` }],
  },
  {
    project: "processor",
    topics: ["what", "how", "overview", "architecture", "zip", "pipeline", "s3", "prometheus", "grafana"],
    answer: "The file processor is a Go service for asynchronous ZIP uploads containing JSON Lines transactions. It stores the archive in S3-compatible storage, dispatches a background job through Kafka, and uses Go workers to validate records in parallel and store results in PostgreSQL. Prometheus and Grafana expose job and dispatch metrics.",
    sources: [{ label: "File Processor architecture", href: `${processor}#architecture` }],
  },
  {
    project: "incident",
    topics: ["why use a go runbook", "ai agent", "runbook", "ollama", "replay", "benchmark", "standalone", "7 7", "4 7"],
    answer: "In seven synthetic replays, the conditional Go runbook passed all seven while the standalone Ollama agent passed four. Go rejected three agent findings because the cited observations did not support them. Live mode uses the Go runbook to determine the finding and can ask Ollama to explain the result.",
    sources: [{ label: "Incident Investigator benchmark", href: `${incident}#observed-benchmark` }],
  },
  {
    project: "incident",
    topics: ["what", "how", "overview", "evidence", "abstain", "abstention", "diagnose", "render queue", "read only", "citation"],
    answer: "Incident Investigator is a read-only Go engine for diagnosing stalled background jobs. The service runbook chooses which observations to inspect, cites evidence for its finding, and gives an operator a next check. It abstains when the evidence is incomplete. The repo includes a PostgreSQL integration and a public HTTP render-queue example.",
    sources: [{ label: "Incident Investigator README", href: incident }],
  },
  {
    project: "triage",
    topics: ["evaluation", "benchmark", "accuracy", "abstention", "abstain", "model", "ollama"],
    answer: "In one local evaluation, qwen3:4b-instruct passed six of six labeled synthetic cases, including all three expected abstentions. A pass required the expected finding and the required evidence citations. The evaluation guide describes the fixtures and how to run them.",
    sources: [{ label: "Denial Triage evaluation", href: `${triage}/blob/main/docs/evaluation.md` }],
  },
  {
    project: "triage",
    topics: ["what", "how", "work", "overview", "healthcare", "claims", "claim denial", "audit", "analyst", "authorization", "remittance", "citations"],
    answer: "Go matches synthetic claims, payer remittances, and authorizations into review cases. An optional local Ollama agent can propose a finding and cite the case records it used. Go validates those citations, and an analyst reviews the evidence and records the final decision in a separate audit entry.",
    sources: [{ label: "Denial Triage architecture", href: `${triage}#architecture` }],
  },
];

const demos: Record<Project, Source> = {
  processor: { label: "Run the File Processor demo", href: `${processor}#run-the-demo-locally` },
  incident: { label: "Run the Incident Investigator demo", href: `${incident}#run-the-demo` },
  triage: { label: "Run the Denial Triage demo", href: `${triage}#run-locally` },
};

export function findCuratedAnswer(question: string, previous?: Project) {
  const normalized = ` ${question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
  const includes = (term: string) => normalized.includes(` ${term} `);
  const explicit = (Object.keys(projects) as Project[]).filter(project => projects[project].some(includes));
  const followUp = /\b(it|that|this project|the demo|how do i run)\b/.test(normalized);
  const scoped = explicit.length ? explicit : followUp && previous ? [previous] : [];

  if (explicit.length > 1) {
    return { answer: "I can look up one repository at a time. Which project would you like to start with?", sources: [] };
  }

  if (/\b(run|install|setup|set up|start|try)\b/.test(normalized) && scoped.length === 1) {
    const project = scoped[0];
    return { answer: "The repository has a local setup guide with prerequisites and a sample run.", sources: [demos[project]], project };
  }

  // Generic terms are only useful when a project was named or carried into a follow-up.
  const generic = new Set(["what", "how", "work", "overview", "architecture", "benchmark", "performance", "evidence", "citation", "citations", "ollama", "model", "down", "offline", "outage", "retry", "worker", "concurrency", "evaluation", "accuracy", "read only", "replay", "standalone"]);
  let top: Entry | undefined;
  let bestScore = 0;

  for (const entry of entries) {
    if (scoped.length && !scoped.includes(entry.project)) continue;
    const score = entry.topics.reduce((sum, topic) => {
      if (!includes(topic) || (!scoped.length && generic.has(topic))) return sum;
      return sum + topic.split(" ").length ** 2;
    }, 0);

    if (score > bestScore) {
      top = entry;
      bestScore = score;
    }
  }

  if (top) return top;

  return {
    answer: "I couldn’t find a sourced answer in the project notes. Try asking about Kafka recovery, worker leases, the incident benchmark, or claim denial triage.",
    sources: [],
    project: scoped[0],
  };
}
