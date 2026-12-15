"use client";

import { useState } from "react";
import { SYMBOL, TOKEN_CONFIG, type RaidTemplate } from "@/config/token.config";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { CutButton } from "./CutButton";
import { Emblem } from "./Emblem";
import { IconCheck, IconCopy, IconX } from "./Icons";
import { PfpGenerator } from "./PfpGenerator";
import { Reveal } from "./Reveal";
import { SectionHeader } from "./SectionHeader";
import { SpotlightCard } from "./SpotlightCard";
import { useToast } from "./Toast";
import styles from "./RaidHub.module.css";

const { raid, chain, brand } = TOKEN_CONFIG;
const LIMIT = 280;

function compose(template: RaidTemplate): string {
  const tags = raid.hashtags.map((t) => `#${t}`).join(" ");
  return `${template.text}\n\nCA: ${chain.contractAddress}\n${SYMBOL} ${tags}`;
}

function CharRing({ count }: { count: number }) {
  const r = 10;
  const c = 2 * Math.PI * r;
  const ratio = Math.min(1, count / LIMIT);
  const over = count > LIMIT;
  const warn = LIMIT - count <= 20;
  return (
    <span className={styles.counter} data-over={over || undefined} data-warn={warn || undefined}>
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
        <circle cx="13" cy="13" r={r} fill="none" stroke="var(--line-strong)" strokeWidth="2" />
        <circle
          cx="13"
          cy="13"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray={`${ratio * c} ${c}`}
          transform="rotate(-90 13 13)"
        />
      </svg>
      <span>{LIMIT - count}</span>
    </span>
  );
}

export function RaidHub() {
  const [templateId, setTemplateId] = useState(raid.templates[0]?.id ?? "");
  const [text, setText] = useState(() => (raid.templates[0] ? compose(raid.templates[0]) : ""));
  const { copied, copy } = useCopyToClipboard();
  const { notify } = useToast();

  const selectTemplate = (t: RaidTemplate) => {
    setTemplateId(t.id);
    setText(compose(t));
  };

  const onCopy = async () => {
    const ok = await copy(text);
    if (ok) notify("RAID TEXT COPIED", "Paste it under every timeline. Go.");
    else notify("COPY FAILED", "Select the text and copy manually.", "danger");
  };

  const intent = `https://x.com/intent/post?text=${encodeURIComponent(text)}`;
  const count = Array.from(text).length;

  return (
    <section id="raid" className={styles.section} aria-labelledby="raid-title">
      <div className="container">
        <SectionHeader
          id="raid-title"
          index="04"
          eyebrow="COMMUNITY // WARFARE"
          title={raid.heading}
          subtitle={raid.subheading}
        />

        <div className={styles.grid}>
          <Reveal className={styles.composerCell}>
            <SpotlightCard className={styles.panel} cut>
              <div className={styles.panelHead}>
                <span className={styles.panelTitle}>
                  <span className={styles.tag}>01</span> X RAID COMPOSER
                </span>
                <div className={styles.templates} role="tablist" aria-label="Raid templates">
                  {raid.templates.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={t.id === templateId}
                      className={styles.templateBtn}
                      onClick={() => selectTemplate(t)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.post}>
                <div className={styles.postHead}>
                  <span className={styles.avatar}>
                    <Emblem size={30} />
                  </span>
                  <span className={styles.author}>
                    <span className={styles.authorName}>
                      {brand.name} <span className={styles.verified}>✓</span>
                    </span>
                    <span className={styles.authorHandle}>{raid.defaultHandle} · now</span>
                  </span>
                  <IconX size={16} className={styles.xMark} />
                </div>
                <label className="visually-hidden" htmlFor="raid-text">
                  Raid post text
                </label>
                <textarea
                  id="raid-text"
                  className={styles.textarea}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={9}
                  spellCheck={false}
                  data-lenis-prevent
                />
                <div className={styles.postFoot}>
                  <span className={styles.hint}>EDITABLE // TWEAK BEFORE POSTING</span>
                  <CharRing count={count} />
                </div>
              </div>

              <div className={styles.actions}>
                <CutButton
                  variant="ghost"
                  onClick={onCopy}
                  icon={copied ? <IconCheck size={15} /> : <IconCopy size={15} />}
                  className={copied ? styles.copied : undefined}
                >
                  {copied ? "COPIED" : "COPY RAID TEXT"}
                </CutButton>
                <CutButton href={intent} magnetic icon={<IconX size={14} />}>
                  POST TO X
                </CutButton>
              </div>
            </SpotlightCard>
          </Reveal>

          <Reveal className={styles.pfpCell} delay={140}>
            <SpotlightCard className={styles.panel} tone="secondary">
              <div className={styles.panelHead}>
                <span className={styles.panelTitle}>
                  <span className={styles.tag}>02</span> PFP / BADGE FORGE
                </span>
                <span className={styles.panelMeta}>CANVAS // 100% PROCEDURAL</span>
              </div>
              <PfpGenerator />
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
