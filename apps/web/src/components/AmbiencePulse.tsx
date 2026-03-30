import type { Ambience } from "../types";

const ambienceCopy: Record<Ambience, { title: string; body: string }> = {
  mystery: {
    title: "نبض غامض",
    body: "تردد بارد وإشارات متقطعة تدفعك لقراءة ما بين الصمت.",
  },
  embers: {
    title: "رماد حي",
    body: "دفء منخفض مع حواف مشتعلة كأن التاريخ ما زال يطلق شرره الأخير.",
  },
  discovery: {
    title: "وميض اكتشاف",
    body: "إيقاع صافٍ يفتح المجال لدهشة علمية تتجاوز الزمن المتوقع.",
  },
  war: {
    title: "صدى صراع",
    body: "توتر محكوم يوحي بخطوات ثقيلة ورسائل لم تصل كاملة.",
  },
};

export function AmbiencePulse({ ambience }: { ambience: Ambience }) {
  const content = ambienceCopy[ambience];

  return (
    <section className="panel ambience-panel">
      <div className={`ambience-panel__swatch ambience-panel__swatch--${ambience}`} />
      <div>
        <p className="eyebrow">Ambient Field</p>
        <h3>{content.title}</h3>
        <p>{content.body}</p>
      </div>
    </section>
  );
}
