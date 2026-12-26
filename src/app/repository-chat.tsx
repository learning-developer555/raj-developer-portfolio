"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { suggestedQuestions, type Project } from "./repository-knowledge";
import { repositoryOptions, searchRepositories } from "./repository-search";

type Exchange = { question: string; result: ReturnType<typeof searchRepositories> };

export default function RepositoryChat() {
  const [history, setHistory] = useState<Exchange[]>([]);
  const [draft, setDraft] = useState("");
  const [scope, setScope] = useState<Project | "">("");
  const input = useRef<HTMLInputElement>(null);
  const latest = history.at(-1);
  const conversation = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (conversation.current) conversation.current.scrollTop = 0;
  }, [latest]);

  function ask(question: string) {
    const query = question.trim();
    if (!query) return;
    const result = searchRepositories(query, scope || undefined, latest?.result.project);
    setHistory(current => [...current.slice(-9), { question: query, result }]);
    setDraft("");
    input.current?.focus({ preventScroll: true });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(draft);
  }

  return (
    <div className="repository-chat">
      <div className="chat-header">
        <strong><span className="status-dot" aria-hidden="true" /> Repository Q&amp;A</strong>
        {latest && <button className="replay" type="button" onClick={() => { setHistory([]); setDraft(""); input.current?.focus(); }}>Clear chat</button>}
      </div>
      <div ref={conversation} className="chat-history" aria-label="Conversation" tabIndex={0}>
        {latest ? (
          <ol reversed>
            {[...history].reverse().map(({ question, result }, index) => (
              <li key={history.length - index} className="exchange">
                <p className="chat-question"><span className="sr-only">You asked: </span>{question}</p>
                <div className="chat-answer">
                  <p>{result.answer}</p>
                  {result.evidence.length > 0 && (
                    <ul className="chat-evidence" aria-label="Documentation excerpts">
                      {result.evidence.map(item => (
                        <li key={item.href}>
                          <a href={item.href}>{item.title} <span aria-hidden="true">↗</span></a>
                          <small>{item.label} · {item.path}</small>
                          <p>{item.text}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                  {result.sources.length > 0 && (
                    <ul className="chat-sources" aria-label="GitHub sources">
                      {result.sources.map(source => <li key={source.href}><a href={source.href}>{source.label} <span aria-hidden="true">↗</span></a></li>)}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ol>
        ) : <p className="chat-intro">Ask about the architecture, failure handling, or benchmark results in my public Go projects.</p>}
      </div>
      <p className="sr-only" role="status">{latest ? `Answer: ${latest.result.answer} ${latest.result.evidence[0]?.text ?? ""}` : ""}</p>
      <div className="chat-prompts" aria-label="Suggested questions">
        {suggestedQuestions.map(question => <button key={question} type="button" onClick={() => ask(question)}>{question}</button>)}
      </div>
      <div className="chat-scope">
        <label htmlFor="repo-scope">Search scope</label>
        <select id="repo-scope" value={scope} onChange={event => setScope(event.target.value as Project | "")}>
          <option value="">All projects</option>
          {repositoryOptions.map(({ label, project }) => <option key={project} value={project}>{label}</option>)}
        </select>
      </div>
      <form className="chat-form" onSubmit={submit}>
        <label className="sr-only" htmlFor="repo-question">Ask a question about the repositories</label>
        <input ref={input} id="repo-question" value={draft} onChange={event => setDraft(event.target.value)} maxLength={280} autoComplete="off" placeholder="Ask about a project…" required />
        <button className="button primary" type="submit">Ask <span aria-hidden="true">↑</span></button>
      </form>
      <p className="chat-note">Searches an indexed copy of the public GitHub docs in your browser. Questions stay on this page.</p>
    </div>
  );
}
