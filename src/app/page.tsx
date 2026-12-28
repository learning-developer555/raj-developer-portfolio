import HeroPointer from "./hero-pointer";
import IncidentTrace from "./incident-trace";
import RepositoryChat from "./repository-chat";
import repositoryIndex from "./repository-index.json";
import SectionMotion from "./section-motion";

type StackGroup = { label: string; tools: string[] };

const projectStacks = {
  processor: [
    { label: "API & validation", tools: ["Go", "Gin", "REST", "JSON Lines & JSON Schema", "gojsonschema", "google/uuid", "godotenv"] },
    { label: "Data & messaging", tools: ["PostgreSQL · pgx", "Apache Kafka · franz-go", "S3-compatible Silo · MinIO Go SDK", "Redis · go-redis (health checks)"] },
    { label: "Observability", tools: ["Prometheus", "Grafana"] },
    { label: "Delivery & testing", tools: ["Docker Compose", "Alpine Linux", "golang-migrate", "GitHub Actions", "Go integration & race tests", "Python 3 (benchmarks)", "Bash", "curl"] },
  ],
  investigator: [
    { label: "Engine & adapters", tools: ["Go CLI", "PostgreSQL · pgx", "HTTP/JSON render queue"] },
    { label: "Model & optional integration", tools: ["Ollama · Qwen3 4B Instruct", "MCP Go SDK · stdio"] },
    { label: "Demo & testing", tools: ["Apache Kafka outage demo", "Docker Compose", "Bash", "curl", "jq", "GitHub Actions", "Go race tests"] },
  ],
  triage: [
    { label: "Analyst workspace", tools: ["HTML", "CSS", "Vanilla JavaScript", "Fetch API"] },
    { label: "Backend, data & model", tools: ["Go · net/http", "REST/JSON", "PostgreSQL · pgx", "CSV fixtures", "Ollama · Qwen3 4B Instruct"] },
    { label: "Delivery & testing", tools: ["Docker Compose", "Alpine Linux", "golang-migrate", "GitHub Actions", "Go integration & race tests", "Python 3 (smoke tests)", "Node.js (JS syntax check)"] },
  ],
  portfolio: [
    { label: "Interface", tools: ["Next.js App Router", "React", "TypeScript", "Tailwind CSS + custom CSS"] },
    { label: "Search & indexing", tools: ["Browser-side lexical ranking", "JSON document index", "Node.js index refresh", "GitHub Markdown"] },
    { label: "Deployment", tools: ["GitHub", "Vercel", "Static prerendering"] },
  ],
} satisfies Record<string, StackGroup[]>;

const indexedDocuments = new Set(repositoryIndex.map(({ repo, path }) => `${repo}/${path}`)).size;

function ProjectStack({ id, groups }: { id: string; groups: StackGroup[] }) {
  return (
    <section className="project-stack" aria-labelledby={id}>
      <h4 id={id}>Tech stack</h4>
      <dl>
        {groups.map(({ label, tools }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <ul className="tags" aria-label={label}>
                {tools.map(tool => <li key={tool}>{tool}</li>)}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="wrap header-inner">
          <a className="wordmark" href="#top" aria-label="Raj Patel, back to top"><span className="monogram" aria-hidden="true">rp.</span> Raj Patel</a>
          <nav aria-label="Main navigation">
            <a href="#projects">Projects</a>
            <a href="#experience">Experience</a>
            <a className="nav-chat" href="#ask">Ask the repos</a>
            <a className="nav-contact" href="#contact">Contact <span aria-hidden="true">↗</span></a>
          </nav>
        </div>
      </header>

      <main id="main">
        <SectionMotion />
        <section className="hero wrap" aria-labelledby="intro-title">
          <div>
            <h1 id="intro-title">Golang &amp; Python<br /> <em>Developer</em></h1>
            <p className="hero-specialties">Distributed Systems · AWS &amp; Azure · Generative AI</p>
            <p className="hero-copy">I’m Raj Patel, a backend engineer with about seven years of software development experience. I build Go services for large datasets, Kafka event processing, and recoverable background jobs. I use Python for test automation and backend tooling.</p>
            <p className="hero-copy">My AI projects use Ollama and Qwen3 to explain stalled jobs and help analysts review synthetic claim denials. In the triage tool, Go checks the model’s citations and the analyst makes the final decision.</p>
            <dl className="hero-skills" aria-label="Core skills">
              <div><dt>Backend &amp; data</dt><dd>Go, Python, REST, GraphQL, Kafka, PostgreSQL, Redis</dd></div>
              <div><dt>API security</dt><dd>API Gateway, JWT, OpenID Connect, RBAC</dd></div>
              <div><dt>Cloud &amp; CI/CD</dt><dd>AWS, Azure, Docker, Kubernetes, Terraform, Jenkins, GitHub Actions</dd></div>
              <div><dt>Generative AI</dt><dd>Ollama, Qwen3, tool calling, structured outputs, citation validation, evaluation</dd></div>
              <div><dt>Retrieval</dt><dd>Ranked GitHub document search with source citations</dd></div>
            </dl>
            <div className="actions">
              <a className="button primary" href="#projects">Explore projects <span aria-hidden="true">↓</span></a>
              <a className="button secondary" href="#ask">Ask the repos <span aria-hidden="true">↘</span></a>
            </div>
            <p className="location">McKinney, Texas <span aria-hidden="true">/</span> Open to U.S. opportunities</p>
          </div>

          <IncidentTrace />
          <HeroPointer />
        </section>

        <section className="proof" aria-label="Reported demo results">
          <div className="wrap proof-grid">
            <div><strong>~28k<span> records/sec</span></strong><p>File processor · two workers, 120k-record local benchmark</p></div>
            <div><strong>7/7</strong><p>Incident Investigator · conditional Go runbook, synthetic replays</p></div>
            <div><strong>6/6</strong><p>Denial Triage · local Ollama evaluation, synthetic cases</p></div>
          </div>
        </section>

        <section id="projects" className="wrap section" aria-labelledby="projects-title">
          <p className="eyebrow">SELECTED WORK</p>
          <h2 id="projects-title">Engineering <em>case studies.</em></h2>
          <div className="project-grid">
            <article className="project featured" data-reveal aria-labelledby="processor-title">
              <div className="project-copy">
                <p className="eyebrow">DISTRIBUTED SYSTEMS</p>
                <h3 id="processor-title">Distributed File Processor</h3>
                <p>Upload a ZIP of transaction records and get a job ID immediately. Go workers validate records in parallel and save the results in PostgreSQL.</p>
              </div>
              <figure className="project-visual pipeline">
                <figcaption>From upload to recoverable job</figcaption>
                <ol><li><strong>Go API</strong><small>Accept ZIP</small></li><li><strong>PostgreSQL</strong><small>Job + outbox</small></li><li><strong>Kafka</strong><small>Dispatch event</small></li><li><strong>Go workers</strong><small>Lease + validate</small></li></ol>
                <p>~20.6k → ~28k records/sec with a second worker process.</p>
              </figure>
              <div className="project-bottom">
                <ProjectStack id="processor-stack" groups={projectStacks.processor} />
                <details><summary>Architecture &amp; trade-offs</summary><p>The API writes the job and outbox event in one PostgreSQL transaction, so a broker outage leaves the job recoverable. The consumer records dispatch before committing its Kafka offset. Worker leases allow recovery after a crash, and lease tokens prevent a stale worker from writing results.</p></details>
                <div className="project-links"><a href="https://github.com/learning-developer555/go-distributed-file-processor">Repository <span aria-hidden="true">↗</span></a><a href="https://www.linkedin.com/feed/update/urn:li:activity:7540932511124799488/">Benchmark overview <span aria-hidden="true">↗</span></a></div>
              </div>
            </article>

            <article className="project" data-reveal aria-labelledby="incident-title">
              <div className="project-copy">
                <p className="eyebrow">RELIABILITY TOOLING</p>
                <h3 id="incident-title">Incident Investigator for Go</h3>
                <p>A read-only tool that takes a job ID, checks the evidence, and tells an operator what to inspect next. It can abstain when the evidence is incomplete.</p>
              </div>
              <figure className="project-visual evaluation">
                <figcaption>Synthetic incident replays</figcaption>
                <div className="score"><span>Conditional Go runbook</span><strong>7 / 7</strong></div>
                <div className="score"><span>Standalone Ollama agent</span><strong>4 / 7</strong></div>
              </figure>
              <div className="project-bottom">
                <ProjectStack id="investigator-stack" groups={projectStacks.investigator} />
                <details><summary>Architecture &amp; trade-offs</summary><p>The Go runbook decides which observations to check, validates the citations, and can abstain if the evidence is incomplete. Ollama can explain the resulting report. An optional MCP integration reads Docker service status as supplementary context. The benchmark exposed three unsupported findings from the standalone agent, which helped inform the runbook design.</p></details>
                <div className="project-links"><a href="https://github.com/learning-developer555/incident-investigator">Repository <span aria-hidden="true">↗</span></a><a href="https://www.linkedin.com/feed/update/urn:li:activity:7542659073075503104/">Watch demo <span aria-hidden="true">↗</span></a></div>
              </div>
            </article>

            <article className="project" data-reveal aria-labelledby="triage-title">
              <div className="project-copy">
                <p className="eyebrow">HUMAN-REVIEWED AI</p>
                <h3 id="triage-title">Healthcare Claim Denial Triage</h3>
                <p>A workspace for investigating synthetic claim denials. A local AI agent can propose a finding with citations, and the analyst records the final decision.</p>
              </div>
              <figure className="project-visual evidence">
                <figcaption>Example review flow</figcaption>
                <div className="score"><span>Claim · remittance · authorization</span><strong>Evidence</strong></div>
                <div className="score"><span>Finding or abstention</span><strong>Analyst review</strong></div>
              </figure>
              <div className="project-bottom">
                <ProjectStack id="triage-stack" groups={projectStacks.triage} />
                <details><summary>Architecture &amp; trade-offs</summary><p>Go matches incoming records and opens review cases. Qwen3 runs locally through Ollama and calls read-only tools scoped to the selected case. It returns a structured finding with citations, and Go verifies those citations against the records the tools retrieved. The analyst makes the final decision. The local evaluation included three cases where the model had to abstain.</p></details>
                <div className="project-links"><a href="https://github.com/learning-developer555/go-healthcare-denial-triage">Repository <span aria-hidden="true">↗</span></a><a href="https://github.com/learning-developer555/go-healthcare-denial-triage/blob/main/docs/evaluation.md">Evaluation <span aria-hidden="true">↗</span></a></div>
              </div>
            </article>

            <article className="project featured" id="portfolio-project" data-reveal aria-labelledby="portfolio-project-title">
              <div className="project-copy">
                <p className="eyebrow">INFORMATION RETRIEVAL</p>
                <h3 id="portfolio-project-title">Developer Portfolio &amp; Repository Q&amp;A</h3>
                <p>This site lets visitors ask technical questions about my Go projects. The chat ranks documentation passages, keeps project context for simple follow-ups, and links each result to the relevant GitHub section.</p>
              </div>
              <figure className="project-visual evaluation">
                <figcaption>Searchable GitHub documentation</figcaption>
                <div className="score"><span>Indexed documents</span><strong>{indexedDocuments}</strong></div>
                <div className="score"><span>Searchable passages</span><strong>{repositoryIndex.length}</strong></div>
              </figure>
              <div className="project-bottom">
                <ProjectStack id="portfolio-project-stack" groups={projectStacks.portfolio} />
                <details><summary>Architecture &amp; trade-offs</summary><p>A Node.js script converts public repository Markdown into a bundled JSON index. The browser ranks matches with term-frequency and document-frequency scoring, with optional project filtering. Weak matches return a no-match message. Search runs locally in the browser, so the deployed site needs no model API or database.</p></details>
                <div className="project-links">
                  <a href="#ask">Try the chatbot <span aria-hidden="true">↓</span></a>
                  <a href="https://github.com/learning-developer555/raj-developer-portfolio">Repository <span aria-hidden="true">↗</span></a>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section id="ask" className="section wrap assistant-layout" aria-labelledby="ask-title">
          <div className="assistant-copy" data-reveal>
            <p className="eyebrow">PROJECT Q&amp;A</p>
            <h2 id="ask-title">Ask the <em>repos.</em></h2>
            <p>Ask about architecture, benchmarks, setup, or recovery across my three Go projects. The chat ranks passages from an indexed copy of the public docs in your browser and links to the relevant GitHub sections.</p>
          </div>
          <RepositoryChat />
        </section>

        <section id="experience" className="experience section" aria-labelledby="experience-title">
          <div className="wrap experience-layout">
            <div><p className="eyebrow">PROFESSIONAL EXPERIENCE</p><h2 id="experience-title">Go <em>in practice.</em></h2><a className="text-link" href="https://www.linkedin.com/in/rajpatel6666/">Full experience on LinkedIn <span aria-hidden="true">↗</span></a></div>
            <ol className="timeline" data-reveal>
              <li><p className="dates">SEP 2026 – PRESENT</p><h3>Software Engineer <span>· Optum</span></h3><p>Contribute to microservice integrations that validate upstream API data before forwarding it. Remediate application and cloud security findings.</p></li>
              <li><p className="dates">SEP 2024 – SEP 2026</p><h3>Golang Developer <span>· Wells Fargo</span></h3><p>Built a Go service for large ZIP ingestion with AWS S3 storage and JSON schema validation. Automated API tests and supported Docker and Kubernetes delivery.</p></li>
              <li><p className="dates">DEC 2023 – AUG 2024</p><h3>Golang Developer <span>· Walmart Global Tech</span></h3><p>Built concurrent Go services and REST and GraphQL APIs for an application modernization project. Integrated Kafka and supported AWS deployments.</p></li>
              <li><p className="dates">JUL 2022 – DEC 2022</p><h3>Golang Developer <span>· NBCUniversal</span></h3><p>Built a Go service that transformed data from multiple APIs and wrote it to Amazon S3. Developed a Slack bot to automate election scheduling and execution.</p></li>
              <li><p className="dates">JAN 2021 – JUN 2022</p><h3>Software Developer <span>· L Brands</span></h3><p>Built Go REST APIs for third-party integrations and a service that read large volumes of PostgreSQL records. Supported Docker, Jenkins, and Kubernetes deployments.</p></li>
              <li><p className="dates">FEB 2020 – DEC 2020</p><h3>Golang / Python Developer <span>· Zions Bank</span></h3><p>Helped migrate a Python monolith to Go. Built a PostgreSQL-to-S3 export service, worked on Kafka producers and consumers, and added structured logging and API monitoring.</p></li>
              <li><p className="dates">JAN 2019 – DEC 2019</p><h3>Golang / Java Developer <span>· Info Edge Solutions</span></h3><p>Prototyped a Go report generator and built MongoDB-backed services. Developed a SOAP/XML integration and added event logging and error reporting with Java servlets.</p></li>
            </ol>
          </div>
        </section>

        <section id="contact" className="section wrap" aria-labelledby="contact-title">
          <div className="contact-panel" data-reveal>
            <div><p className="eyebrow">OPEN TO U.S. OPPORTUNITIES</p><h2 id="contact-title">Hiring for Go backend work?</h2><p>I’m based in McKinney, Texas, and open to on-site, hybrid, and remote roles.</p></div>
            <div className="contact-actions">
              <a className="button primary" href="mailto:r.patel17398@gmail.com">r.patel17398@gmail.com <span aria-hidden="true">↗</span></a>
              <a className="button secondary" href="https://www.linkedin.com/in/rajpatel6666/">Connect on LinkedIn <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </section>
      </main>
      <footer className="wrap site-footer"><span>Raj Patel · Golang &amp; Python Developer</span><a href="#top">Back to top <span aria-hidden="true">↑</span></a></footer>
    </>
  );
}
