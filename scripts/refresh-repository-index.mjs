import { mkdir, readFile, writeFile } from "node:fs/promises";

const owner = "learning-developer555";
const repositories = {
  "go-distributed-file-processor": [
    "README.md", "docs/transactional-outbox.md", "docs/kafka-consumer.md",
    "docs/performance.md", "docs/deployment.md",
  ],
  "incident-investigator": ["README.md"],
  "go-healthcare-denial-triage": [
    "README.md", "docs/evaluation.md", "docs/case-api.md",
    "docs/data-dictionary.md", "docs/analyst-workspace.md", "docs/release.md",
  ],
};
const output = new URL("../src/app/repository-index.json", import.meta.url);
const paths = Object.entries(repositories).flatMap(([repo, files]) => files.map(path => ({ repo, path })));
const snapshot = process.argv[2] ? JSON.parse(await readFile(process.argv[2], "utf8")) : null;

async function loadDocument(repo, path) {
  if (snapshot) {
    const document = snapshot.find(item => item.repo === repo && item.path === path);
    if (!document?.markdown) throw new Error(`Missing snapshot document: ${repo}/${path}`);
    return document.markdown;
  }

  const url = `https://raw.githubusercontent.com/${owner}/${repo}/main/${path}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`${response.status} while reading ${repo}/${path}`);
  return response.text();
}

function plainText(line) {
  return line
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`/g, "")
    .replace(/\*\*|__|<br\s*\/?\s*>/g, "")
    .replace(/^\s*(?:[-*+] |\d+\. |>? ?> )/, "")
    .trim();
}

function indexDocument(repo, path, markdown) {
  const sections = [];
  const slugCounts = new Map();
  let fenced = "";
  let section;

  for (const line of markdown.split(/\r?\n/)) {
    const fence = line.match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      if (!fenced) fenced = fence[1];
      else if (fence[1].startsWith(fenced)) fenced = "";
      continue;
    }
    if (fenced) continue;

    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (heading) {
      const title = plainText(heading[2]);
      const slug = title.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").replace(/ /g, "-");
      const count = slugCounts.get(slug) ?? 0;
      slugCounts.set(slug, count + 1);
      const anchor = count ? `${slug}-${count}` : slug;
      section = { title, anchor, lines: [] };
      sections.push(section);
    } else if (section) {
      if (/^\s*(\||[>*+-]\s|\d+\.\s)/.test(line)) section.lines.push("");
      if (!/^\s*\|[|\s:-]+\|\s*$/.test(line)) section.lines.push(plainText(line));
    }
  }

  return sections.flatMap(({ title, anchor, lines }) => {
    const href = `https://github.com/${owner}/${repo}/blob/main/${path}#${anchor}`;
    const blocks = lines.join("\n").split(/\n\s*\n/).map(block => block.trim().replace(/\s+/g, " "));
    const credentials = /password|private key|access token|local-demo-admin/i;
    return blocks
      .map(text => credentials.test(text)
        ? text.split(/(?<=[.!?])\s+(?=[A-Z])/).filter(sentence => !credentials.test(sentence)).join(" ")
        : text)
      .filter(text => text.length >= 28)
      .map(text => {
        const tableRow = text.startsWith("|") && text.endsWith("|");
        const excerpt = tableRow ? text.split("|").map(cell => cell.trim()).filter(Boolean).join(" · ") : text;
        return { repo, path, title, href, text: excerpt, tableRow };
      });
  });
}

const chunks = (await Promise.all(paths.map(async ({ repo, path }) => indexDocument(repo, path, await loadDocument(repo, path))))).flat();
if (!chunks.length) throw new Error("The repository index is empty.");
await mkdir(new URL("../src/app/", import.meta.url), { recursive: true });
await writeFile(output, JSON.stringify(chunks) + "\n");
console.log(`Indexed ${chunks.length} passages from ${paths.length} public GitHub documents.`);
