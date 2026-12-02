"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRight } from "./Icons";

type Intent = { id: string; label: string; subject: string; body: string };

/** Highlights the [placeholders] the sender still has to fill in. */
function fill(text: string): ReactNode[] {
  return text
    .split(/(\[[^\]]+\])/)
    .map((part, i) => (part.startsWith("[") ? <mark key={i}>{part}</mark> : part));
}

/**
 * A pre-written email the visitor can open in their own mail app: pick what
 * it's about, see the draft, send. Saves them staring at a blank message.
 */
export default function ContactComposer({ email, intents }: { email: string; intents: Intent[] }) {
  const [id, setId] = useState(intents[0].id);
  const [copied, setCopied] = useState(false);
  const intent = intents.find((i) => i.id === id) ?? intents[0];
  const href = `mailto:${email}?subject=${encodeURIComponent(intent.subject)}&body=${encodeURIComponent(intent.body)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable (insecure context or denied): the address is still selectable.
    }
  };

  return (
    <div className="composer">
      <div className="frame__bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>New message</span>
      </div>

      <div className="composer__intent" role="group" aria-label="What is this about?">
        {intents.map((i) => (
          <button
            key={i.id}
            type="button"
            aria-pressed={i.id === intent.id}
            onClick={() => setId(i.id)}
          >
            {i.label}
          </button>
        ))}
      </div>

      <dl className="composer__fields">
        <div>
          <dt>To</dt>
          <dd>
            <span className="composer__to">{email}</span>
            <button type="button" className="composer__copy" onClick={copy} data-copied={copied}>
              <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
            </button>
          </dd>
        </div>
        <div>
          <dt>Subject</dt>
          <dd key={intent.id} className="composer__swap">
            {fill(intent.subject)}
          </dd>
        </div>
      </dl>

      <div className="composer__body" key={intent.id}>
        {intent.body.split("\n").map((line, i) => (
          <p key={i} style={{ "--i": i } as CSSProperties}>
            {line ? fill(line) : " "}
          </p>
        ))}
      </div>

      <div className="composer__foot">
        <a className="btn btn--primary" href={href}>
          Open in my email app <ArrowUpRight size={14} />
        </a>
        <p>Fill in the highlighted bits before sending.</p>
      </div>
    </div>
  );
}
