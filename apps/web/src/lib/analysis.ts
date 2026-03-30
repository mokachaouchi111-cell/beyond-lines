import type { AnalysisResult, CaseFile, Story, UserProgress } from "../types";

const connectiveMarkers = ["لأن", "لذلك", "بسبب", "يشير", "يدل", "نتيجة", "من ثم", "ولهذا", "بالتالي"];
const timelineMarkers = ["قبل", "بعد", "ثم", "لاحق", "أثناء", "عندما", "في البداية", "في النهاية"];

export const caseFiles: Record<string, CaseFile> = {
  "moon-messenger": {
    difficulty: "Beginner",
    evidence: [
      {
        id: "tone-shift",
        label: "تغير النبرة",
        detail: "النبرة تتبدل قبل الانقطاع مباشرة، ما يوحي بانتقال من تقرير عادي إلى لحظة توتر.",
        keywords: ["النبرة", "الصوت", "الانقطاع", "التوتر", "اللحظة"],
      },
      {
        id: "missing-segment",
        label: "المقطع المفقود",
        detail: "جزء من البث اختفى من السرد المتداول، وهو دليل على فجوة لا يشرحها التشويش وحده.",
        keywords: ["المقطع", "المفقود", "الحذف", "اختفى", "الصمت"],
      },
      {
        id: "timing-window",
        label: "توقيت الإشارة",
        detail: "ظهرت الإشارة في نافذة زمنية قصيرة متزامنة مع الهبوط، لا في أي وقت عشوائي.",
        keywords: ["التوقيت", "الهبوط", "الإشارة", "النافذة", "التزامن"],
      },
    ],
    hypotheses: [
      { id: "intentional-redaction", label: "حذف مقصود", angle: "هناك شيء التقط ثم أزيل من الرواية العامة." },
      { id: "technical-noise", label: "تشويش تقني", angle: "ما حدث خلل صوتي عادي جرى تضخيمه لاحقًا." },
      { id: "human-misread", label: "سوء تفسير", angle: "السامعون ربطوا أجزاء متفرقة بشكل مبالغ فيه." },
    ],
    community: [
      {
        id: "nova-cut",
        author: "Architect Nova",
        hypothesisId: "intentional-redaction",
        summary: "الفراغ ليس في التسجيل فقط، بل في السرد الرسمي الذي تلاه. هذا يوحي بحذف واعٍ.",
        votes: 24,
      },
      {
        id: "archivist-rhythm",
        author: "Archivist 17",
        hypothesisId: "technical-noise",
        summary: "لو كان حذفًا كاملًا لما بقي تغير النبرة ظاهرًا قبل الانقطاع بهذه الدرجة.",
        votes: 12,
      },
    ],
  },
  "ashes-of-library": {
    difficulty: "Advanced",
    evidence: [
      {
        id: "trade-routes",
        label: "المسارات التجارية",
        detail: "حركة التجارة تحدد كيف انتقلت المعرفة بعيدًا عن مركز المكتبة حتى بعد الكارثة.",
        keywords: ["التجارة", "المسارات", "الرحالة", "الانتقال", "المخطوطات"],
      },
      {
        id: "conflicting-testimony",
        label: "شهادات متضاربة",
        detail: "الروايات لا تتفق على سبب الفقد ولا توقيته، ما يعني أن الحقيقة مركبة لا حادثًا واحدًا.",
        keywords: ["الشهادات", "المتضاربة", "الروايات", "الحريق", "الفقد"],
      },
      {
        id: "slow-erosion",
        label: "تآكل بطيء",
        detail: "المعرفة قد تضيع بالتدريج عبر الإهمال والسلطة، لا بلحظة نار واحدة فقط.",
        keywords: ["الإهمال", "السلطة", "التآكل", "التدريجي", "الذاكرة"],
      },
    ],
    hypotheses: [
      { id: "single-fire", label: "حريق واحد", angle: "ضياع المعرفة يعود إلى كارثة مركزية واحدة." },
      { id: "layered-loss", label: "فقد متعدد الطبقات", angle: "الخسارة تراكمت عبر حريق وإهمال وإعادة كتابة للتاريخ." },
      { id: "political-rewrite", label: "إعادة كتابة", angle: "الخطر الأكبر لم يكن الاحتراق بل ما كُتب بعده." },
    ],
    community: [
      {
        id: "rune-trade",
        author: "Archivist Rune",
        hypothesisId: "layered-loss",
        summary: "إذا بقيت المخطوطات تتحرك تجاريًا، فالفقد ليس لحظة واحدة بل سلسلة نزف طويلة.",
        votes: 19,
      },
      {
        id: "mira-memory",
        author: "Archivist Mira",
        hypothesisId: "political-rewrite",
        summary: "الرواية المنتصرة قد تمحو ما نجا أصلًا، وهذا فقد أخطر من الرماد نفسه.",
        votes: 16,
      },
    ],
  },
  "engine-of-antikythera": {
    difficulty: "Expert",
    evidence: [
      {
        id: "gear-complexity",
        label: "تعقيد التروس",
        detail: "تركيب الآلة يشير إلى معرفة رياضية وهندسية أسبق بكثير مما نظن.",
        keywords: ["التروس", "الآلية", "التعقيد", "الهندسة", "الحساب"],
      },
      {
        id: "missing-lineage",
        label: "السلسلة المفقودة",
        detail: "لا تظهر آثار كافية للمحطات الوسيطة التي قادت إلى هذا المستوى من الصنع.",
        keywords: ["السلسلة", "المفقودة", "المحطات", "المدارس", "التقنية"],
      },
      {
        id: "buried-evidence",
        label: "دفن الدليل",
        detail: "البحر والسياسة والزمن ساهمت جميعًا في طمس السياق الذي كانت الآلة جزءًا منه.",
        keywords: ["البحر", "السياسة", "الزمن", "الطمس", "السياق"],
      },
    ],
    hypotheses: [
      { id: "isolated-genius", label: "عبقرية فردية", angle: "الآلة استثناء نادر لا يثبت شبكة معرفة واسعة." },
      { id: "hidden-network", label: "شبكة معرفة ضائعة", angle: "وراء القطعة مدرسة أو مجتمع تقني كامل ضاع أثره." },
      { id: "survivor-bias", label: "تحيز البقاء", angle: "ما يبدو استثناء قد يكون فقط ما نجا من ظروف قاسية." },
    ],
    community: [
      {
        id: "atlas-network",
        author: "Architect Atlas",
        hypothesisId: "hidden-network",
        summary: "وجود هذه الدقة يعني أن هناك بيئة تدريب وصناعة، لا لحظة عبقرية معزولة فقط.",
        votes: 21,
      },
      {
        id: "local-bias",
        author: "Archivist Local",
        hypothesisId: "survivor-bias",
        summary: "نحن نرى الأثر الناجي ونبني عليه كل القصة، وربما كانت هناك أمثلة كثيرة لم تنج.",
        votes: 14,
      },
    ],
  },
};

const fallbackCaseFile: CaseFile = {
  difficulty: "Beginner",
  evidence: [],
  hypotheses: [],
  community: [],
};

function normalize(text: string) {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function countMatchedEvidence(caseFile: CaseFile, haystack: string) {
  return caseFile.evidence.filter((item) => item.keywords.some((keyword) => haystack.includes(keyword)));
}

function countMarkers(markers: string[], haystack: string) {
  return markers.filter((marker) => haystack.includes(marker)).length;
}

export function getCaseFile(slug: string): CaseFile {
  return caseFiles[slug] ?? fallbackCaseFile;
}

export function evaluateCase(story: Story, submittedText: string, hypothesisId: string): AnalysisResult {
  const caseFile = getCaseFile(story.slug);
  const normalized = normalize(submittedText);
  const matchedEvidence = countMatchedEvidence(caseFile, normalized);
  const logicHits = countMarkers(connectiveMarkers, normalized);
  const timelineHits = countMarkers(timelineMarkers, normalized);

  const evidence = Math.min(3, matchedEvidence.length);
  const logic = logicHits >= 3 ? 3 : logicHits >= 2 ? 2 : logicHits >= 1 ? 1 : 0;

  let contradiction = 0;
  if (normalized.length >= 180) {
    contradiction = 2;
  } else if (normalized.length >= 90) {
    contradiction = 1;
  }
  if (normalized.includes("أكيد") && normalized.includes("ربما")) {
    contradiction = Math.max(0, contradiction - 1);
  }

  const timeline = timelineHits >= 2 ? 2 : timelineHits >= 1 ? 1 : 0;
  const score = evidence + logic + contradiction + timeline;

  const feedback: string[] = [];
  if (matchedEvidence.length < 2) {
    const missing = caseFile.evidence
      .filter((item) => !matchedEvidence.some((matched) => matched.id === item.id))
      .slice(0, 2)
      .map((item) => item.label);
    feedback.push(`أغفلت أدلة مهمة مثل: ${missing.join("، ")}.`);
  } else {
    feedback.push(`أحسنت استخدام الأدلة: ${matchedEvidence.map((item) => item.label).join("، ")}.`);
  }

  if (logic < 2) {
    feedback.push("اربط بين الأدلة والنتيجة بعبارات سببية أوضح مثل: لأن، لذلك، نتيجة لذلك.");
  } else {
    feedback.push("بنية التحليل منطقية وتربط بين المقدمات والاستنتاج بشكل جيد.");
  }

  if (timeline < 1) {
    feedback.push("التسلسل الزمني غير واضح. أضف قبل/بعد/ثم لتوضيح مسار الحدث.");
  } else {
    feedback.push("التسلسل الزمني في تحليلك واضح ويساعد على فهم القضية.");
  }

  if (contradiction < 2) {
    feedback.push("التحليل يحتاج تفصيلًا أكبر أو صياغة أكثر حسمًا لتقليل التناقض الداخلي.");
  }

  if (score >= 8) {
    feedback.push("هذا تحليل قوي وقابل للمنافسة داخل الأرشيف.");
  }

  return {
    score,
    breakdown: { evidence, logic, contradiction, timeline },
    feedback,
    matchedEvidence: matchedEvidence.map((item) => item.label),
    hypothesisId,
    submittedText,
  };
}

export function buildUserProgress(results: Record<string, AnalysisResult>): UserProgress {
  const entries = Object.values(results);
  const totalScore = entries.reduce((sum, entry) => sum + entry.score, 0);
  const completedCases = entries.length;
  const averageScore = completedCases ? Number((totalScore / completedCases).toFixed(1)) : 0;

  let rank: UserProgress["rank"] = "Analyst";
  if (totalScore >= 24) {
    rank = "Mastermind";
  } else if (totalScore >= 12) {
    rank = "Investigator";
  }

  const currentThreshold = rank === "Analyst" ? 0 : rank === "Investigator" ? 12 : 24;
  const nextThreshold = rank === "Analyst" ? 12 : rank === "Investigator" ? 24 : 24;
  const nextRankProgress =
    nextThreshold === currentThreshold
      ? 100
      : Math.min(100, Math.round(((totalScore - currentThreshold) / (nextThreshold - currentThreshold)) * 100));

  return {
    completedCases,
    totalScore,
    averageScore,
    rank,
    nextRankProgress,
  };
}

export function getNextRankLabel(rank: UserProgress["rank"]) {
  if (rank === "Analyst") {
    return "Investigator";
  }
  if (rank === "Investigator") {
    return "Mastermind";
  }
  return "Mastermind";
}
