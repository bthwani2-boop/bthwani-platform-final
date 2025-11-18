# دليل تبنّي القالب المحمول
1) انسخ الحزمة إلى مستودع الوثائق الخاص بمنصّتك الأخرى.
2) لا تعدّل النمذجة الأساسية؛ حرّر portability/portability_profile.json فقط.
3) أنشئ ملف mapping باسم منصّتك: portability/mapping_YOUR_PLATFORM.json يربط SERVICES/SURFACES.
4) إن أردت OpenAPI خاصًا بمنصّتك، أضف ملفًا جديدًا تحت openapi/ دون تغيير admin.yaml.
5) لا تضع أسرارًا في الحزمة. أي سر = Vault خارج الحزمة.
6) استخدم c4/structurizr/c4.dsl لتوليد صور، أو mermaid/*.md مباشرة في Git.
7) أي تخصيص جديد يُسجَّل ADR منفصل خارج هذا القالب لمنع تداخل المنصّات.
