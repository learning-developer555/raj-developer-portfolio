import index from "./repository-index.json";
import { findCuratedAnswer, projects, suggestedQuestions, type Project } from "./repository-knowledge";

const repositories = {
  "go-distributed-file-processor": { project: "processor", label: "Distributed File Processor" },
  "incident-investigator": { project: "incident", label: "Incident Investigator" },
  "go-healthcare-denial-triage": { project: "triage", label: "Healthcare Denial Triage" },
} as const;

export const repositoryOptions = Object.values(repositories);

const stopWords = new Set(
  "a an about across all also am and any are as at be been being but by can could compare did do does doing for from had has have how i if in into is it its me of on or our please raj show should so some than that the their them then there these they this those through to up us use used using was were what when where which who why will with would you your".split(" "),
);
const followUpWords = new Set(["also", "and", "what about", "how about"]);

function tokens(text: string) {
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? [])
    .filter(word => word.length > 1 && !stopWords.has(word))
    .map(word => word.replace(/([a-z]{3,})ies$/, "$1y").replace(/([a-z]{4,})(?:ing|ed)$/, "$1").replace(/([a-z]{4,}[^s])s$/, "$1"));
}

function termCounts(terms: string[]) {
  const counts = new Map<string, number>();
  for (const term of terms) counts.set(term, (counts.get(term) ?? 0) + 1);
  return counts;
}

const documentFrequency = new Map<string, number>();
const corpus = index.map(passage => {
  const repo = repositories[passage.repo as keyof typeof repositories];
  const heading = new Set(tokens(passage.title));
  const body = tokens(passage.text);
  const counts = termCounts(body);
  for (const term of new Set([...heading, ...counts.keys()])) {
    documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1);
  }
  return { ...passage, ...repo, heading, counts, length: body.length };
});
const averageLength = corpus.reduce((sum, passage) => sum + passage.length, 0) / corpus.length;

type Evidence = { path: string; project: Project; label: string; title: string; href: string; text: string };
type Answer = {
  answer: string;
  sources: { label: string; href: string }[];
  evidence: Evidence[];
  project?: Project;
};

function rankedPassages(query: string[], scopes: Project[]) {
  return corpus
    .filter(passage => !scopes.length || scopes.includes(passage.project))
    .map(passage => {
      let score = 0;
      let count = 0;

      for (const term of query) {
        const frequency = documentFrequency.get(term) ?? 0;
        const inHeading = passage.heading.has(term);
        const occurrences = passage.counts.get(term) ?? 0;
        if (!inHeading && !occurrences) continue;

        const inverseFrequency = Math.log(1 + (corpus.length - frequency + 0.5) / (frequency + 0.5));
        const lengthFactor = 0.32 + 0.68 * passage.length / averageLength;
        score += inverseFrequency * ((2.2 * occurrences) / (occurrences + 1.2 * lengthFactor) + (inHeading ? 0.72 : 0));
        count++;
      }

      return { passage, score: score * (count / query.length) * (passage.tableRow ? 0.83 : 1), count };
    })
    .filter(result => result.score >= 1.7 && result.count >= (query.length > 1 ? 2 : 1))
    .sort((a, b) => b.score - a.score);
}

export function searchRepositories(question: string, selected?: Project, previous?: Project): Answer {
  const normalized = question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const names = Object.entries(projects) as [Project, string[]][];
  const named = names.filter(([, aliases]) => aliases.some(alias => ` ${normalized} `.includes(` ${alias} `)));
  const followUp = /\b(it|that|this project|the demo|how do i run)\b/.test(normalized)
    || [...followUpWords].some(prefix => normalized.startsWith(`${prefix} `));
  const current = selected ?? (named.length === 1 ? named[0][0] : followUp ? previous : undefined);
  const scopes = selected ? [selected] : named.length > 1 ? named.map(([project]) => project) : current ? [current] : [];

  let meaningful = normalized;
  for (const [, aliases] of named) {
    for (const alias of aliases) meaningful = ` ${meaningful} `.replaceAll(` ${alias} `, " ").trim();
  }
  const query = [...new Set(tokens(meaningful))];
  const ranking = query.length ? rankedPassages(query, scopes) : [];
  const top = ranking[0];
  const specific = findCuratedAnswer(question, current);

  if ((!selected || specific.project === selected) && specific.sources.length
    && (suggestedQuestions.includes(question) || /\b(run it|run the demo|what is|how does.*work)\b/.test(normalized))) {
    return { ...specific, evidence: [] };
  }

  if (!top) {
    if (specific.sources.length && (!current || specific.project === current)) return { ...specific, evidence: [] };
    return {
      answer: "I couldn’t find enough supporting material in the indexed documentation. Try a project name and a concrete term, like “duplicate authorization” or “rejected Kafka events.”",
      sources: [],
      evidence: [],
      project: current,
    };
  }

  const evidence: Evidence[] = [top.passage];
  for (const result of ranking.slice(1)) {
    if (evidence.length >= 3 || result.score < top.score * 0.48) break;
    const { passage } = result;
    if (result.count < top.count - 1 || evidence.some(item => item.href === passage.href)) continue;
    evidence.push(passage);
  }

  return {
    answer: evidence.length === 1 ? "Here’s the best match in the repository docs." : "These sections are the closest matches in the repository docs.",
    sources: [],
    evidence,
    project: current ?? (named.length > 1 ? undefined : top.passage.project),
  };
}
