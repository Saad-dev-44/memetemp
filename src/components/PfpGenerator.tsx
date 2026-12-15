"use client";

import { useEffect, useRef, useState } from "react";
import { TOKEN_CONFIG } from "@/config/token.config";
import { drawPfp } from "@/lib/pfp";
import { CutButton } from "./CutButton";
import { IconDice, IconDownload } from "./Icons";
import { useToast } from "./Toast";
import styles from "./PfpGenerator.module.css";

const { raid, brand, theme } = TOKEN_CONFIG;
const SIZE = 1024;

/** Live canvas PFP / badge generator with one-click PNG download. */
export function PfpGenerator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [handle, setHandle] = useState(raid.defaultHandle);
  const [variantId, setVariantId] = useState(raid.pfpVariants[0]?.id ?? "neon");
  const [seed, setSeed] = useState(427);
  const [fontsReady, setFontsReady] = useState(0);
  const { notify } = useToast();

  const variant = raid.pfpVariants.find((v) => v.id === variantId) ?? raid.pfpVariants[0];

  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) setFontsReady((n) => n + 1);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !variant) return;
    const slash =
      variant.accent.toLowerCase() === theme.accentSecondary.toLowerCase() ? theme.accentPrimary : theme.accentSecondary;
    drawPfp(canvas, {
      handle,
      ticker: brand.ticker,
      brandName: brand.name,
      rimText: brand.rimText,
      accent: variant.accent,
      glow: variant.glow,
      slash,
      background: theme.bgVoid,
      textMain: theme.textMain,
      textMuted: theme.textMuted,
      seed,
    });
  }, [handle, variant, seed, fontsReady]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const safe = (handle.replace(/[^a-z0-9_-]/gi, "") || "operative").toLowerCase();
    const filename = `${brand.ticker.toLowerCase()}-pfp-${safe}.png`;
    canvas.toBlob((blob) => {
      if (!blob) {
        notify("EXPORT FAILED", "Your browser blocked canvas export.", "danger");
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      notify("PFP DOWNLOADED", filename);
    }, "image/png");
  };

  return (
    <div className={styles.root}>
      <div className={styles.preview}>
        <canvas
          ref={canvasRef}
          width={SIZE}
          height={SIZE}
          className={styles.canvas}
          role="img"
          aria-label={`${brand.ticker} profile badge preview for ${handle}`}
        />
        <span className={styles.res} aria-hidden>
          {`${SIZE}×${SIZE} // PNG`}
        </span>
      </div>

      <div className={styles.controls}>
        <label className={styles.field}>
          <span className={styles.fieldLabel}>OPERATIVE HANDLE</span>
          <input
            className={styles.input}
            value={handle}
            maxLength={20}
            spellCheck={false}
            autoComplete="off"
            onChange={(e) => setHandle(e.target.value)}
          />
        </label>

        <div className={styles.field}>
          <span className={styles.fieldLabel}>COLORWAY</span>
          <div className={styles.variants} role="radiogroup" aria-label="Badge colorway">
            {raid.pfpVariants.map((v) => (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={v.id === variantId}
                className={styles.variant}
                onClick={() => setVariantId(v.id)}
              >
                <span className={styles.swatch} style={{ background: v.accent, boxShadow: `0 0 10px ${v.glow}` }} />
                {v.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.buttons}>
          <CutButton variant="ghost" onClick={() => setSeed((s) => (s * 9301 + 49297) % 233280)} icon={<IconDice size={15} />}>
            RANDOMIZE
          </CutButton>
          <CutButton onClick={download} icon={<IconDownload size={15} />}>
            DOWNLOAD PNG
          </CutButton>
        </div>
      </div>
    </div>
  );
}
