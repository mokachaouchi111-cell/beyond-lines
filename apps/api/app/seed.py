from datetime import datetime, timedelta

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from .models import CommentPulse, IdeaThread, Story, StoryMetric

now = datetime.utcnow()

SEED_STORIES = [
    {
        "slug": "moon-messenger",
        "title": "رسالة من القمر",
        "era": "1969 - Cold Signals",
        "category": "signals",
        "cluster_key": "forbidden-signals",
        "teaser": "إشارة مشوشة رافقت الهبوط القمري ثم اختفت من السرد الرسمي.",
        "summary": "ملف يجمع بين أرشيف البث، الشهادات المتضاربة، ومتى بدأ الصمت.",
        "body_markdown": "## الملف\nتعامل هذا السرد مع مقطع من الاتصالات تكرر فيه انقطاع النبرة في لحظات محسوبة.\n\n## ما وراء السطور\nالتحليل يربط بين التوقيت، اللغة المستخدمة، وما تم قصه لاحقاً من التسجيلات المتداولة.\n\n## النظرية\nهل كان الأمر مجرد تشويش تقني، أم لحظة رصدت شيئاً لم يكن ينبغي أن يصل إلى العامة؟",
        "ambience": "mystery",
        "puzzle_kind": "visual",
        "orb_color": "#8ac6ff",
        "artifact_model": "cracked-moon-seal",
        "artifact_label": "Lunar Relay Seal",
        "artifact_asset": "puzzle-icon.jpg",
        "backdrop_asset": "parchment.png",
        "space_x": -1.8,
        "space_y": -0.3,
        "space_z": 2.2,
        "puzzle_target": [2, 4, 1],
        "theory_prompt": "ما التفسير الأقرب: تشويش طبيعي أم حذف مقصود؟",
        "hint_prompt": "رتب الإشارات حسب لحظة الظهور، لا حسب شدتها.",
        "discoverer_name": None,
        "estimated_minutes": 7,
        "is_published": True,
        "created_at": now - timedelta(hours=4),
        "updated_at": now - timedelta(hours=2),
    },
    {
        "slug": "ashes-of-library",
        "title": "رماد المكتبة الضائعة",
        "era": "Ancient Echoes",
        "category": "history",
        "cluster_key": "lost-civilizations",
        "teaser": "بين الحريق والأسطورة، ماذا ضاع حقاً من مكتبة غيّرت الذاكرة البشرية؟",
        "summary": "أرشيف بصري عن الشهادات المتناقضة، المسارات التجارية، وحدود الرواية المنتصرة.",
        "body_markdown": "## الملف\nنقترب من المكتبة عبر أصوات الرحالة والمؤرخين، لا عبر الرواية الواحدة.\n\n## العدسة الزمنية\nكل شاهد يضيف طبقة ويخفي أخرى، ولهذا تبدو الحقيقة أقرب إلى فسيفساء من كونها وثيقة.\n\n## النظرية\nربما لم تحترق المعرفة دفعة واحدة، بل تآكلت عبر أزمنة من الإهمال والسيطرة.",
        "ambience": "embers",
        "puzzle_kind": "visual",
        "orb_color": "#ffb36b",
        "artifact_model": "charred-scroll",
        "artifact_label": "Ashen Scroll Core",
        "artifact_asset": "parchment.png",
        "backdrop_asset": "parchment.png",
        "space_x": 2.5,
        "space_y": 0.6,
        "space_z": -0.8,
        "puzzle_target": [1, 3, 5],
        "theory_prompt": "أين ترى الفقد الحقيقي: في الحريق أم في إعادة كتابة التاريخ؟",
        "hint_prompt": "اتبع الحواف الداكنة قبل المركز المتوهج.",
        "discoverer_name": "Archivist Rune",
        "estimated_minutes": 5,
        "is_published": True,
        "created_at": now - timedelta(days=8),
        "updated_at": now - timedelta(days=2),
    },
    {
        "slug": "engine-of-antikythera",
        "title": "آلة تتنبأ بالسماء",
        "era": "Ancient Mechanics",
        "category": "mechanics",
        "cluster_key": "forbidden-signals",
        "teaser": "قطعة صدئة من البحر قلبت فهمنا لدقة العلم القديم.",
        "summary": "نقرب العدسة من التروس، الفجوات العلمية، ولماذا ظل هذا التعقيد مدفوناً قروناً.",
        "body_markdown": "## الملف\nالآلة ليست مجرد أثر نادر، بل تحدٍ مباشر لفكرة التدرج البسيط في التاريخ التقني.\n\n## ما وراء السطور\nحين تظهر قفزة معرفية مبكرة، يبدأ السؤال: أين بقية السلسلة؟\n\n## النظرية\nربما كانت هناك مدارس تقنية أكثر تقدماً، لكن آثارها لم تنج من البحر والسياسة والزمن.",
        "ambience": "discovery",
        "puzzle_kind": "rhythm",
        "orb_color": "#7cffd7",
        "artifact_model": "orbital-gear",
        "artifact_label": "Helios Gear Stack",
        "artifact_asset": "puzzle-icon.jpg",
        "backdrop_asset": "parchment.png",
        "space_x": 0.2,
        "space_y": 1.2,
        "space_z": -2.6,
        "puzzle_target": [4, 0, 2],
        "theory_prompt": "هل هذه معجزة فردية أم أثر من شبكة معرفة ضاعت؟",
        "hint_prompt": "وازن المسارات الخارجية قبل القلب.",
        "discoverer_name": None,
        "estimated_minutes": 6,
        "is_published": False,
        "created_at": now - timedelta(days=95),
        "updated_at": now - timedelta(days=48),
    },
]

SEED_METRICS = {
    "moon-messenger": {"completion_rate": 0.84, "average_unlock_seconds": 48.0, "dwell_minutes": 6.7, "active_readers": 12},
    "ashes-of-library": {"completion_rate": 0.78, "average_unlock_seconds": 39.0, "dwell_minutes": 5.1, "active_readers": 8},
    "engine-of-antikythera": {"completion_rate": 0.66, "average_unlock_seconds": 54.0, "dwell_minutes": 4.8, "active_readers": 4},
}

SEED_PULSES = {
    "moon-messenger": [
        {"author_label": "Architect Nova", "role": "architect", "body": "راقبوا لحظة انكسار البث، هناك شيء حُذف بعدها.", "intensity": 5, "created_at": now - timedelta(hours=1)},
        {"author_label": "Archivist 17", "role": "archivist", "body": "النبرة تتغير قبل الانقطاع بثانيتين تقريباً.", "intensity": 3, "created_at": now - timedelta(hours=6)},
    ],
    "ashes-of-library": [
        {"author_label": "Archivist Rune", "role": "archivist", "body": "الأثر التجاري في القصة أقوى من رواية الحريق وحدها.", "intensity": 4, "created_at": now - timedelta(days=1)},
    ],
}

SEED_THREADS = [
    {"author_label": "Archivist S", "body": "هل يمكن فتح ملف عن الرسائل الغامضة في الأساطيل البحرية القديمة؟", "category": "history", "is_accepted": False},
    {"author_label": "Archivist Mira", "body": "لدي خيط حول خرائط سماوية سبقت عصرها، قد يناسب سلسلة الآثار الميكانيكية.", "category": "mechanics", "is_accepted": True},
]


def seed_data(db: Session) -> None:
    existing = db.scalar(select(Story.id).limit(1))
    if existing:
        db.execute(delete(CommentPulse).where(CommentPulse.author_label == "Archivist Local"))
        db.commit()
        return

    for story_payload in SEED_STORIES:
        story = Story(**story_payload)
        db.add(story)
        db.flush()
        db.add(StoryMetric(story_id=story.id, **SEED_METRICS[story.slug]))
        for pulse in SEED_PULSES.get(story.slug, []):
            db.add(CommentPulse(story_id=story.id, **pulse))

    for thread in SEED_THREADS:
        db.add(IdeaThread(**thread))

    db.commit()
