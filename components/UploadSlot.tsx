"use client";

// 공용 업로드 드롭 슬롯: 클릭/드래그&드롭으로 파일을 받는 카드.
// - 채워진 슬롯은 ✕(제거)로 비우거나, 카드를 다시 눌러 교체할 수 있다.
// - accept 와 다른 확장자를 넣으면 어떤 파일을 넣어야 하는지 안내한다(드롭도 검증).
import { useRef, useState } from "react";
import styles from "./UploadSlot.module.css";

// accept(".xlsx,.xls") → 사람이 읽는 안내 문구
function acceptLabel(accept: string) {
  const a = accept.toLowerCase();
  if (a.includes("xls")) return "엑셀(.xlsx)";
  if (a.includes("doc")) return "워드(.docx)";
  return accept;
}

export default function UploadSlot({
  title,
  hint,
  file,
  onPick,
  onClear,
  accept = ".xlsx,.xls",
}: {
  title: string;
  hint: string;
  file: File | null;
  onPick: (f: File) => void;
  onClear?: () => void;
  accept?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [err, setErr] = useState("");

  // 확장자 검증 후 통과한 것만 부모로 전달
  function take(files: FileList | null | undefined) {
    const f = files?.[0];
    if (!f) return;
    const exts = accept.split(",").map((s) => s.trim().toLowerCase());
    const ok = exts.some((e) => f.name.toLowerCase().endsWith(e));
    if (!ok) {
      setErr(`${acceptLabel(accept)} 파일을 넣으세요. (넣은 파일: ${f.name})`);
      return;
    }
    setErr("");
    onPick(f);
  }

  function clear(e: React.MouseEvent) {
    e.stopPropagation(); // 카드 클릭(=파일 선택)으로 번지지 않게
    setErr("");
    onClear?.();
  }

  return (
    <div
      className={`${styles.slot}${file ? " " + styles.filled : ""}${over ? " " + styles.over : ""}`}
      onClick={() => ref.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        take(e.dataTransfer.files);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") ref.current?.click();
      }}
    >
      {file && onClear && (
        <button className={styles.remove} type="button" onClick={clear} title="파일 제거" aria-label="파일 제거">
          ✕
        </button>
      )}
      <div className={styles.icon}>{file ? "✓" : "＋"}</div>
      <div className={styles.title}>{title}</div>
      {file ? (
        <div className={styles.file}>
          {file.name}
          <span className={styles.replace}>눌러서 교체</span>
        </div>
      ) : (
        <div className={styles.hint}>{over ? "여기에 놓으세요" : hint}</div>
      )}
      {err && <div className={styles.slotErr}>{err}</div>}
      <input
        ref={ref}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          take(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
