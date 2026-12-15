"use client";

import { TOKEN_CONFIG, shortAddress } from "@/config/token.config";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { IconCheck, IconCopy } from "./Icons";
import { useToast } from "./Toast";
import styles from "./CopyCA.module.css";

interface CopyCAProps {
  className?: string;
  compact?: boolean;
}

/** One-click contract address module with COPIED ✓ state, neon flash and toast. */
export function CopyCA({ className, compact = false }: CopyCAProps) {
  const { copied, copy } = useCopyToClipboard();
  const { notify } = useToast();
  const address = TOKEN_CONFIG.chain.contractAddress;

  const onCopy = async () => {
    const ok = await copy(address);
    if (ok) notify("CONTRACT ADDRESS COPIED", shortAddress(address, 6, 6));
    else notify("COPY FAILED", "Select the address and copy manually.", "danger");
  };

  return (
    <div
      className={`${styles.root} ${className ?? ""}`}
      data-copied={copied || undefined}
      data-compact={compact || undefined}
    >
      <div className={styles.meta}>
        <span className={styles.label}>CA</span>
        <span className={styles.chain}>SPL // {TOKEN_CONFIG.chain.networkLabel}</span>
      </div>
      <div className={styles.row}>
        <code className={styles.address} title={address}>
          {address}
        </code>
        <button
          type="button"
          className={styles.button}
          onClick={onCopy}
          aria-label={copied ? "Contract address copied" : "Copy contract address"}
        >
          <span className={styles.btnFace} data-face="idle">
            <IconCopy size={14} /> COPY CA
          </span>
          <span className={styles.btnFace} data-face="done">
            COPIED <IconCheck size={14} />
          </span>
        </button>
      </div>
      <span className={styles.flash} aria-hidden />
    </div>
  );
}
