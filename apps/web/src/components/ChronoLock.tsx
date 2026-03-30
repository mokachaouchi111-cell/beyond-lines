import { useEffect, useMemo, useState } from "react";

interface ChronoLockProps {
  storySlug: string;
  hint: string;
  onSubmit: (pattern: number[]) => Promise<{ solved: boolean; message: string }>;
}

const SLOT_COUNT = 6;

export function ChronoLock({ storySlug, hint, onSubmit }: ChronoLockProps) {
  const [rings, setRings] = useState<number[]>([0, 1, 2]);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string>("حرك الحلقات لمزامنة الأثر.");

  useEffect(() => {
    const seed = storySlug.length % SLOT_COUNT;
    setRings([seed, (seed + 2) % SLOT_COUNT, (seed + 4) % SLOT_COUNT]);
    setFeedback("حرك الحلقات لمزامنة الأثر.");
  }, [storySlug]);

  const ringStyles = useMemo(
    () =>
      rings.map((value) => ({
        transform: `rotate(${value * 60}deg)`,
      })),
    [rings],
  );

  const adjustRing = (index: number, delta: number) => {
    setRings((current) =>
      current.map((value, ringIndex) => (ringIndex === index ? (value + delta + SLOT_COUNT) % SLOT_COUNT : value)),
    );
  };

  const handleSubmit = async () => {
    setBusy(true);
    const result = await onSubmit(rings);
    setFeedback(result.message);
    setBusy(false);
  };

  return (
    <section className="chrono-lock">
      <div className="chrono-lock__artifact" aria-hidden="true">
        {ringStyles.map((style, index) => (
          <div className={`chrono-lock__ring chrono-lock__ring--${index + 1}`} style={style} key={index}>
            <span />
            <span />
            <span />
          </div>
        ))}
      </div>
      <div className="chrono-lock__controls">
        {rings.map((value, index) => (
          <div className="chrono-lock__dial" key={index}>
            <button type="button" onClick={() => adjustRing(index, 1)}>
              +
            </button>
            <strong>{value}</strong>
            <button type="button" onClick={() => adjustRing(index, -1)}>
              -
            </button>
          </div>
        ))}
      </div>
      <p className="chrono-lock__hint">{hint}</p>
      <button type="button" className="primary-button" onClick={handleSubmit} disabled={busy}>
        {busy ? "جاري المزامنة..." : "فك الشفرة"}
      </button>
      <p className="chrono-lock__feedback">{feedback}</p>
    </section>
  );
}
