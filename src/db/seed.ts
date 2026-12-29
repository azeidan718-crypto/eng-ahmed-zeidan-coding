import { db } from "./index";
import {
  tracks,
  courses,
  lessons,
  quizzes,
  communityQuestions,
  users,
  type VideoScene,
  type CodeExercise,
} from "./schema";
import { count } from "drizzle-orm";
import crypto from "crypto";

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

interface SeedLesson {
  titleAr: string;
  titleEn: string;
  durationSeconds: number;
  aiSummaryAr: string;
  narrationScriptAr: string;
  videoScenes: VideoScene[];
  codeExercise: CodeExercise | null;
  quiz: {
    questionAr: string;
    optionsAr: string[];
    correctIndex: number;
    explanationAr: string;
  };
}

interface SeedCourse {
  slug: string;
  trackSlug: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  descriptionAr: string;
  level: string;
  language: string;
  aiInstructorName: string;
  aiInstructorRole: string;
  durationMinutes: number;
  rating: string;
  enrolledCount: number;
  isFeatured: boolean;
  tags: string[];
  orderIndex: number;
  lessons: SeedLesson[];
}

let seeding: Promise<void> | null = null;

export function ensureSeeded(): Promise<void> {
  seeding ??= seed().catch((error) => {
    seeding = null;
    throw error;
  });
  return seeding;
}

async function seed(): Promise<void> {
  const [{ value: existingTrackCount }] = await db
    .select({ value: count() })
    .from(tracks);

  if (existingTrackCount > 0) {
    return;
  }

  // Create demo student account
  await db
    .insert(users)
    .values({
      name: "أحمد المبرمج",
      email: "student@netcode.ai",
      passwordHash: hashPassword("NetCode2026!"),
      role: "student",
    })
    .onConflictDoNothing();

  const trackRows = await db
    .insert(tracks)
    .values([
      {
        slug: "network-fundamentals",
        titleAr: "أساسيات الشبكات وبروتوكولات الإنترنت",
        titleEn: "Network Fundamentals & Protocols",
        category: "networking",
        descriptionAr:
          "افهم الشبكات من الصفر حتى الاحتراف: نموذج OSI، عنونة IP و Subnetting، بروتوكولات TCP/UDP، و DNS و HTTP/3 بشرح مرئي تفاعلي بالذكاء الاصطناعي.",
        icon: "Network",
        accentColor: "#06B6D4",
        orderIndex: 1,
      },
      {
        slug: "cisco-security-cloud",
        titleAr: "هندسة الشبكات المتقدمة، Cisco، الأمن والسحابة",
        titleEn: "CCNA, Network Security, SDN & 5G",
        category: "networking",
        descriptionAr:
          "توجيه وتبديل الشبكات OSPF و BGP و VLANs، جدران الحماية والـ VPN، الشبكات السحابية SDN، وأمن الشبكات المعزز بالذكاء الاصطناعي.",
        icon: "ShieldCheck",
        accentColor: "#6366F1",
        orderIndex: 2,
      },
      {
        slug: "network-programming",
        titleAr: "برمجة الشبكات والأتمتة الذكية",
        titleEn: "Network Programming & Automation",
        category: "programming",
        descriptionAr:
          "اكتب برامج تتحدث عبر الشبكة مباشرة باستخدام Sockets، WebSockets، و gRPC وأتمت أجهزة التوجيه بالبرمجة والذكاء الاصطناعي.",
        icon: "Terminal",
        accentColor: "#10B981",
        orderIndex: 3,
      },
      {
        slug: "ai-python-js",
        titleAr: "الذكاء الاصطناعي في لغات السكربت والويب وقواعد البيانات",
        titleEn: "AI in Python, JS/TS, SQL & PHP",
        category: "ai-languages",
        descriptionAr:
          "تعلّم كيف يشرح الذكاء الاصطناعي بناء النماذج العصبية ووكلاء الذكاء الاصطناعي في Python و JavaScript/TypeScript و SQL pgvector و PHP.",
        icon: "BrainCircuit",
        accentColor: "#22D3EE",
        orderIndex: 4,
      },
      {
        slug: "ai-systems-languages",
        titleAr: "الذكاء الاصطناعي في لغات الأنظمة والسرعة الفائقة",
        titleEn: "AI in C++, Rust, Go, Java, C# & Mobile",
        category: "ai-languages",
        descriptionAr:
          "اكتشف كيف تبني محركات ذكاء اصطناعي وشبكات عالية الأداء بكل اللغات: C++، Rust، Go، Java، C#، و Swift/Kotlin.",
        icon: "Cpu",
        accentColor: "#F59E0B",
        orderIndex: 5,
      },
    ])
    .returning();

  const trackBySlug = new Map(trackRows.map((t) => [t.slug, t.id]));

  const seedCourses: SeedCourse[] = [
    {
      slug: "osi-tcp-ip-mastery",
      trackSlug: "network-fundamentals",
      titleAr: "أساسيات الشبكات الشاملة: نموذج OSI و TCP/IP و Subnetting",
      titleEn: "Complete Networking: OSI Model, TCP/IP & Subnetting",
      subtitleAr: "رحلة بصرية كاملة لفهم كيف تنتقل كل حزمة بيانات عبر الإنترنت",
      descriptionAr:
        "يشرح لك المعلم الذكي طبقات الشبكة السبع (OSI) وكيف تغلف البيانات (Encapsulation)، مع تحليل عملي للمصافحة الثلاثية TCP Three-Way Handshake وحساب شبكات IPv4/IPv6.",
      level: "مبتدئ",
      language: "Networking",
      aiInstructorName: "نور AI — مهندس الشبكات الذكي",
      aiInstructorRole: "خبير معمارية الشبكات والبروتوكولات",
      durationMinutes: 145,
      rating: "4.9",
      enrolledCount: 4820,
      isFeatured: true,
      tags: ["OSI Model", "TCP/IP", "Subnetting", "DNS", "DHCP"],
      orderIndex: 1,
      lessons: [
        {
          titleAr: "طبقات نموذج OSI السبع ورحلة الحزمة داخل الشبكة",
          titleEn: "The 7 Layers of OSI & Packet Journey",
          durationSeconds: 76,
          aiSummaryAr:
            "في هذا الدرس يشرح الذكاء الاصطناعي كيف يتم تقسيم مهام الشبكة إلى 7 طبقات من التطبيق (Layer 7) حتى الأسلاك والألياف (Layer 1) مع مثال واقعي لفتح موقع ويب.",
          narrationScriptAr:
            "أهلاً بك في رحلة الشبكات! تخيل أنك تفتح موقعاً على هاتفك. تمر البيانات عبر سبع طبقات تسمى نموذج OSI. تبدأ من طبقة التطبيق HTTP، ثم التشفير TLS، ثم الجلسة، ثم النقل TCP الذي يقسم البيانات إلى مقاطع، ثم الشبكة IP التي تضع عنوان المصدر والوجهة، ثم ربط البيانات MAC، وأخيراً الإشارات الفيزيائية عبر الكابل أو الواي فاي.",
          videoScenes: [
            {
              startSec: 0,
              endSec: 18,
              sceneType: "concept",
              titleAr: "لماذا نحتاج نموذج الطبقات السبع؟",
              subtitleAr: "تنظيم الاتصال الشبكي وفصل المسؤوليات",
              narrationAr:
                "أهلاً بك! نموذج OSI يقسم تعقيد الشبكات إلى 7 طبقات مستقلة، بحيث تركز كل طبقة على وظيفة واحدة واضحة دون أن تتأثر بتغييرات الطبقات الأخرى.",
              bulletPointsAr: [
                "توحيد المعايير بين شركات الأجهزة المختلفة (Cisco, Juniper, Huawei)",
                "تسهيل اكتشاف الأعطال Layer-by-Layer Troubleshooting",
                "تغليف البيانات (Encapsulation) عند الإرسال وفكها عند الاستقبال",
              ],
            },
            {
              startSec: 18,
              endSec: 42,
              sceneType: "diagram",
              titleAr: "مخطط الطبقات السبع التفاعلي (OSI Stack)",
              subtitleAr: "من Layer 7 Application إلى Layer 1 Physical",
              narrationAr:
                "انظر إلى المخطط التفاعلي: في الأعلى طبقات البرمجيات مثل HTTP و DNS، وفي المنتصف طبقة النقل TCP وطبقة الشبكة IP، وفي الأسفل الإطارات MAC والإشارات الكهربائية أو الضوئية.",
              bulletPointsAr: [
                "Layer 7-5: Application, Presentation, Session (البيانات والتشفير)",
                "Layer 4: Transport — TCP/UDP وتحديد أرقام المنافذ Ports",
                "Layer 3: Network — توجيه الحزم عبر عناوين IP",
                "Layer 2-1: Data Link (MAC/Switch) & Physical (ألياف/واي فاي)",
              ],
              diagramType: "osi-layers",
            },
            {
              startSec: 42,
              endSec: 62,
              sceneType: "code",
              titleAr: "فحص حزمة شبكة حقيقية برمجياً",
              subtitleAr: "تحليل الرؤوس (Headers) عبر Python",
              narrationAr:
                "يمكننا الآن رؤية هذه الطبقات في الكود! عند فحص حزمة HTTP نجد طبقة Ethernet أولاً، ثم IP، ثم TCP، ثم بيانات التطبيق.",
              bulletPointsAr: [
                "رأس Ethernet يحمل عنوان MAC للمصدر والوجهة",
                "رأس IP يحمل عنوان 192.168.1.10 و TTL",
                "رأس TCP يحدد المنفذ 443 لـ HTTPS",
              ],
              codeLang: "python",
              codeSnippet: `# محاكاة تفكيك طبقات حزمة الشبكة OSI
packet = {
    "L2_Ethernet": {"src_mac": "AA:BB:CC:11:22:33", "dst_mac": "00:1A:2B:44:55:66"},
    "L3_IPv4": {"src_ip": "192.168.1.15", "dst_ip": "104.21.45.8", "ttl": 64},
    "L4_TCP": {"src_port": 54321, "dst_port": 443, "flags": "SYN"},
    "L7_HTTPS": {"method": "GET", "host": "netcode.ai"}
}
for layer, header in packet.items():
    print(f"[{layer}] -> {header}")`,
              highlightLines: [2, 3, 4, 5],
            },
            {
              startSec: 62,
              endSec: 76,
              sceneType: "summary",
              titleAr: "خلاصة المعلم الذكي",
              subtitleAr: "أهم 3 قواعد لا تنساها أبداً",
              narrationAr:
                "باختصار: السويتش يعمل في الطبقة الثانية باستخدام MAC، والراوتر يعمل في الطبقة الثالثة باستخدام IP، والمنفذ Port يحدد التطبيق في الطبقة الرابعة.",
              bulletPointsAr: [
                "Switch = Layer 2 (MAC Address)",
                "Router = Layer 3 (IP Address)",
                "Port 80/443 = Layer 4/7 (HTTP/HTTPS)",
              ],
            },
          ],
          codeExercise: {
            titleAr: "مختبر: محاكاة تغليف حزمة OSI",
            language: "python",
            starterCode: `def encapsulate(data, src_ip, dst_ip, port):
    segment = f"TCP[port={port}]|{data}"
    packet = f"IP[{src_ip}->{dst_ip}]|{segment}"
    frame = f"ETH[MAC]|{packet}|FCS"
    return frame

print(encapsulate("HELLO_AI", "10.0.0.5", "8.8.8.8", 443))`,
            expectedOutput:
              "ETH[MAC]|IP[10.0.0.5->8.8.8.8]|TCP[port=443]|HELLO_AI|FCS",
            aiExplanationAr:
              "تقوم الدالة بتغليف البيانات من الأعلى للأسفل: تبدأ بوضع رأس TCP في الطبقة الرابعة، ثم رأس IP في الطبقة الثالثة، وأخيراً إطار Ethernet في الطبقة الثانية.",
          },
          quiz: {
            questionAr:
              "في أي طبقة من نموذج OSI يعمل جهاز التوجيه (Router) باستخدام عنوان IP؟",
            optionsAr: [
              "الطبقة الثانية — ربط البيانات (Data Link)",
              "الطبقة الثالثة — الشبكة (Network)",
              "الطبقة الرابعة — النقل (Transport)",
              "الطبقة السابعة — التطبيق (Application)",
            ],
            correctIndex: 1,
            explanationAr:
              "يعمل جهاز التوجيه (Router) في الطبقة الثالثة (Network Layer) لقراءة عناوين IP وتحديد أفضل مسار للحزمة.",
          },
        },
        {
          titleAr: "المصافحة الثلاثية TCP Handshake وتقنيات تقسيم الشبكات Subnetting",
          titleEn: "TCP 3-Way Handshake & IPv4 Subnetting",
          durationSeconds: 68,
          aiSummaryAr:
            "يشرح الذكاء الاصطناعي كيف يضمن بروتوكول TCP وصول البيانات بدقة عبر SYN / SYN-ACK / ACK، وكيف نقسم شبكة IP باستخدام قناع الشبكة CIDR.",
          narrationScriptAr:
            "قبل إرسال أي بايت عبر TCP، يتأكد العميل والخادم من جاهزيتهما عبر ثلاث خطوات: SYN ثم SYN-ACK ثم ACK. كما نتعلم كيف نقسم شبكة 192.168.1.0/24 إلى شبكات فرعية بكفاءة عالية.",
          videoScenes: [
            {
              startSec: 0,
              endSec: 22,
              sceneType: "diagram",
              titleAr: "المصافحة الثلاثية TCP 3-Way Handshake",
              subtitleAr: "ضمان موثوقية الاتصال قبل تبادل البيانات",
              narrationAr:
                "يرسل العميل حزمة SYN لطلب الاتصال، فيرد الخادم بـ SYN-ACK للموافقة، ثم يؤكد العميل بـ ACK وبذلك يفتح نفق اتصال موثوق.",
              bulletPointsAr: [
                "1. Client -> Server: SYN (Seq=x)",
                "2. Server -> Client: SYN-ACK (Seq=y, Ack=x+1)",
                "3. Client -> Server: ACK (Ack=y+1)",
              ],
              diagramType: "tcp-handshake",
            },
            {
              startSec: 22,
              endSec: 50,
              sceneType: "code",
              titleAr: "حساب الشبكات الفرعية (Subnetting) بالبايثون",
              subtitleAr: "فهم قناع /24 و /26 وعدد الأجهزة المتاحة",
              narrationAr:
                "عندما يكون لدينا قناع /26، يتبقى 6 بتات للأجهزة، أي 64 عنواناً منها 62 عنواناً قابلاً للاستخدام الفعلي للأجهزة.",
              bulletPointsAr: [
                "Network Address: أول عنوان يحدد هوية الشبكة",
                "Broadcast Address: آخر عنوان للبث الجماعي",
                "Usable Hosts = 2^(32 - prefix) - 2",
              ],
              codeLang: "python",
              codeSnippet: `import ipaddress

net = ipaddress.ip_network("192.168.10.0/26")
print("عنوان الشبكة:", net.network_address)
print("قناع الشبكة:", net.netmask)
print("البث العام:", net.broadcast_address)
print("عدد الأجهزة المتاحة:", net.num_addresses - 2)`,
              highlightLines: [3, 6, 7],
            },
            {
              startSec: 50,
              endSec: 68,
              sceneType: "summary",
              titleAr: "الفرق الذهبي بين TCP و UDP",
              subtitleAr: "متى نختار الموثوقية ومتى نختار السرعة؟",
              narrationAr:
                "نستخدم TCP لتصفح الويب والملفات والبنوك، بينما نستخدم UDP للبث المباشر والألعاب وDNS حيث السرعة أهم من إعادة إرسال الحزم المفقودة.",
              bulletPointsAr: [
                "TCP: اتصال موثوق ومرتب (HTTP, SSH, SMTP)",
                "UDP: إرسال سريع بلا مصافحة (DNS, VoIP, Gaming)",
              ],
            },
          ],
          codeExercise: {
            titleAr: "مختبر: تقسيم شبكة /24 إلى 4 شبكات فرعية",
            language: "python",
            starterCode: `import ipaddress
base = ipaddress.ip_network("192.168.1.0/24")
for i, sub in enumerate(base.subnets(prefixlen_diff=2), 1):
    print(f"Subnet {i}: {sub} | Hosts: {sub.num_addresses - 2}")`,
            expectedOutput:
              "Subnet 1: 192.168.1.0/26 | Hosts: 62\nSubnet 2: 192.168.1.64/26 | Hosts: 62\nSubnet 3: 192.168.1.128/26 | Hosts: 62\nSubnet 4: 192.168.1.192/26 | Hosts: 62",
            aiExplanationAr:
              "بزيادة البادئة بمقدار 2 بت (من /24 إلى /26)، نحصل على 2^2 = 4 شبكات فرعية متساوية، كل منها تتسع لـ 62 جهازاً.",
          },
          quiz: {
            questionAr: "كم عدد عناوين الأجهزة المتاحة فعلياً في شبكة قناعها /26؟",
            optionsAr: ["64 جهازاً", "62 جهازاً", "30 جهازاً", "126 جهازاً"],
            correctIndex: 1,
            explanationAr:
              "لأن 32 - 26 = 6 بتات، إذن 2^6 = 64، ونطرح عنوان الشبكة وعنوان البث فتكون النتيجة 62 جهازاً متاحاً.",
          },
        },
      ],
    },
    {
      slug: "ccna-routing-switching",
      trackSlug: "cisco-security-cloud",
      titleAr: "هندسة Cisco CCNA: التوجيه والتبديل و VLANs و OSPF و BGP",
      titleEn: "CCNA Engineering: VLANs, STP, OSPF & BGP",
      subtitleAr: "صمّم شبكات المؤسسات الكبرى وتعلم أوامر Cisco IOS باحتراف",
      descriptionAr:
        "كورس متكامل في شبكات Cisco يشرحه الذكاء الاصطناعي خطوة بخطوة: عزل الشبكات عبر VLANs، منع الحلقات بـ STP، وبروتوكولات التوجيه الديناميكي OSPF و BGP.",
      level: "متوسط",
      language: "Networking",
      aiInstructorName: "طارق AI — خبير شبكات Cisco",
      aiInstructorRole: "مهندس شبكات رئيسي CCIE AI",
      durationMinutes: 210,
      rating: "4.9",
      enrolledCount: 3650,
      isFeatured: true,
      tags: ["Cisco IOS", "VLAN", "OSPF", "BGP", "Routing"],
      orderIndex: 2,
      lessons: [
        {
          titleAr: "تقسيم الشبكات الافتراضية VLANs وبروتوكول Trunk 802.1Q",
          titleEn: "VLAN Segmentation & 802.1Q Trunking",
          durationSeconds: 65,
          aiSummaryAr:
            "تعرف على كيفية عزل أقسام الشركة في شبكات افتراضية مستقلة على نفس السويتش، وتمريرها عبر رابط Trunk واحد بتقنية 802.1Q.",
          narrationScriptAr:
            "في الشركات الكبيرة لا نضع الموظفين والخوادم والضيوف في نطاق بث واحد. نستخدم VLANs لعزل البث وتحسين الأمان، ثم نربط السويتشات عبر منفذ Trunk يضيف علامة 802.1Q لكل إطار.",
          videoScenes: [
            {
              startSec: 0,
              endSec: 25,
              sceneType: "diagram",
              titleAr: "معمارية التوجيه والـ VLANs",
              subtitleAr: "عزل نطاقات البث وتحسين الأداء الأمني",
              narrationAr:
                "كل VLAN يمثل شبكة IP مستقلة. الإطارات التي تخرج عبر منفذ Trunk تحمل وسم رقم الـ VLAN حتى يعرف السويتش المقابل إلى أي قسم تتبع.",
              bulletPointsAr: [
                "Access Port: متصل بجهاز المستخدم وينتمي لـ VLAN واحد",
                "Trunk Port: يربط السويتشات وينقل عدة VLANs مع Tag 802.1Q",
                "Inter-VLAN Routing: الربط بين الأقسام عبر Router-on-a-Stick أو L3 Switch",
              ],
              diagramType: "routing-table",
            },
            {
              startSec: 25,
              endSec: 50,
              sceneType: "code",
              titleAr: "إعداد VLAN و Trunk بأوامر Cisco IOS",
              subtitleAr: "التطبيق العملي على السويتش",
              narrationAr:
                "انظر لأوامر Cisco IOS: نعرّف VLAN 10 للإدارة و VLAN 20 للهندسة، ثم نضبط المنفذ المتصل بالراوتر ليكون Trunk.",
              bulletPointsAr: [
                "إنشاء VLAN 10 وتسميته",
                "تعيين منفذ Gig0/1 كمنفذ Access",
                "تفعيل encapsulation dot1q على منفذ Trunk",
              ],
              codeLang: "cisco",
              codeSnippet: `Switch(config)# vlan 10
Switch(config-vlan)# name ENGINEERING
Switch(config)# interface GigabitEthernet0/1
Switch(config-if)# switchport mode access
Switch(config-if)# switchport access vlan 10
Switch(config)# interface GigabitEthernet0/24
Switch(config-if)# switchport mode trunk
Switch(config-if)# switchport trunk allowed vlan 10,20`,
              highlightLines: [1, 4, 7, 8],
            },
            {
              startSec: 50,
              endSec: 65,
              sceneType: "summary",
              titleAr: "مراجعة سريعة للـ OSPF و BGP",
              subtitleAr: "التوجيه داخل المؤسسة وخارجها",
              narrationAr:
                "داخل الشبكة نستخدم OSPF لحساب أقصر مسار بخوارزمية Dijkstra، وبين مزودي الإنترنت نستخدم BGP لتوجيه مسارات الإنترنت العالمية.",
              bulletPointsAr: [
                "OSPF: بروتوكول Link-State داخلي سريع التقارب",
                "BGP: بروتوكول العمود الفقري للإنترنت (AS Paths)",
              ],
            },
          ],
          codeExercise: {
            titleAr: "مختبر: تكوين توجيه OSPF بين راوترين",
            language: "cisco",
            starterCode: `Router(config)# router ospf 1
Router(config-router)# router-id 1.1.1.1
Router(config-router)# network 10.0.0.0 0.0.0.255 area 0
Router(config-router)# passive-interface GigabitEthernet0/1`,
            expectedOutput:
              "%OSPF-5-ADJCHG: Process 1, Nbr 2.2.2.2 on Gi0/0 from LOADING to FULL, Loading Done",
            aiExplanationAr:
              "الأمر router ospf 1 يشغّل العملية، والـ Wildcard Mask 0.0.0.255 يحدد نطاق /24 داخل Area 0 الأساسية، و passive-interface يمنع إرسال رسائل Hello لمنفذ المستخدمين.",
          },
          quiz: {
            questionAr:
              "أي منفذ يُستخدم لنقل عدة شبكات VLANs بين سويتشين في وقت واحد؟",
            optionsAr: [
              "Access Port",
              "Trunk Port (802.1Q)",
              "Console Port",
              "Loopback Interface",
            ],
            correctIndex: 1,
            explanationAr:
              "منفذ Trunk يستخدم معيار IEEE 802.1Q لإضافة وسم VLAN ID ونقل بيانات عدة شبكات افتراضية عبر كابل واحد.",
          },
        },
      ],
    },
    {
      slug: "network-security-firewall-vpn",
      trackSlug: "cisco-security-cloud",
      titleAr: "أمن الشبكات الشامل: Firewalls و IPSec VPN وكشف الهجمات بالذكاء الاصطناعي",
      titleEn: "Network Security, Firewalls, VPN & AI Intrusion Detection",
      subtitleAr: "احمِ الشبكات من هجمات DDoS والتجسس باستخدام جدران الحماية ونماذج كشف الشذوذ",
      descriptionAr:
        "شرح متعمق لجدران الحماية Stateful و Next-Gen، تشفير الأنفاق WireGuard و IPSec، وبناء نظام كشف تسلل IDS يعتمد على الذكاء الاصطناعي.",
      level: "متقدم",
      language: "Networking",
      aiInstructorName: "نور AI — مهندس الشبكات الذكي",
      aiInstructorRole: "خبير الأمن السيبراني والشبكات",
      durationMinutes: 175,
      rating: "4.9",
      enrolledCount: 2980,
      isFeatured: false,
      tags: ["Firewall", "VPN", "Zero Trust", "IDS/IPS", "AI Security"],
      orderIndex: 3,
      lessons: [
        {
          titleAr: "جدران الحماية العميقة وأنفاق VPN وتطبيق Zero Trust",
          titleEn: "NGFW, VPN Tunnels & Zero Trust Architecture",
          durationSeconds: 62,
          aiSummaryAr:
            "كيف تفرق جدران الحماية الحديثة بين التصفح الآمن والبرمجيات الخبيثة، وكيف تشفّر أنفاق VPN بيانات الشركة عبر الإنترنت.",
          narrationScriptAr:
            "في عالم اليوم لم يعد الجدار التقليدي يكفي. نستخدم معمارية Zero Trust حيث لا نثق بأي جهاز دون تحقق مستمر، ونشفّر الحركة عبر WireGuard أو IPSec مع مراقبة فورية بالذكاء الاصطناعي.",
          videoScenes: [
            {
              startSec: 0,
              endSec: 28,
              sceneType: "diagram",
              titleAr: "معمارية الجدار الناري ونفق VPN المشفر",
              subtitleAr: "حماية حدود الشبكة والتشفير من طرف لطرف",
              narrationAr:
                "عند مرور الحزم عبر الـ Firewall، يتم فحص الحالة Stateful والطبقة السابعة، بينما تمر بيانات الفروع داخل نفق مشفر لا يمكن التنصت عليه.",
              bulletPointsAr: [
                "Packet Filtering & Stateful Inspection",
                "Deep Packet Inspection (DPI) لكشف التهديدات",
                "IPSec / WireGuard لتشفير الروابط بين الفروع",
              ],
              diagramType: "firewall-vpn",
            },
            {
              startSec: 28,
              endSec: 62,
              sceneType: "code",
              titleAr: "كشف هجمات مسح المنافذ بالذكاء الاصطناعي",
              subtitleAr: "مثال عملي بـ Python لتحليل سلوك الحزم",
              narrationAr:
                "هنا نكتب كاشف شذوذ بسيط يراقب معدل حزم SYN القادمة من كل عنوان IP لاكتشاف هجمات Port Scan أو SYN Flood خلال أجزاء من الثانية.",
              bulletPointsAr: [
                "حساب معدل الحزم المشبوهة لكل مصدر",
                "عزل المهاجم تلقائياً عبر قواعد Firewall API",
              ],
              codeLang: "python",
              codeSnippet: `from collections import Counter

syn_packets = ["185.10.1.5", "185.10.1.5", "185.10.1.5", "10.0.0.4", "185.10.1.5"]
counts = Counter(syn_packets)

for ip, rate in counts.items():
    if rate >= 3:
        print(f"[AI-IDS ALERT] حظر فوري للعنوان {ip} — اشتباه SYN Flood ({rate} حزم)")`,
              highlightLines: [6, 7, 8],
            },
          ],
          codeExercise: {
            titleAr: "مختبر: قاعدة جدار حماية ذكية لتصفية الترافيك",
            language: "python",
            starterCode: `rules = {"443": "ALLOW", "22": "ALLOW_VPN_ONLY", "23": "DENY"}
incoming = [("443", "10.0.0.8"), ("23", "45.33.12.1")]
for port, src in incoming:
    action = rules.get(port, "DENY")
    print(f"Traffic from {src} -> Port {port}: {action}")`,
            expectedOutput:
              "Traffic from 10.0.0.8 -> Port 443: ALLOW\nTraffic from 45.33.12.1 -> Port 23: DENY",
            aiExplanationAr:
              "القواعد تعتمد مبدأ Default Deny: يُسمح بمنفذ 443 المشفر، ويُمنع منفذ Telnet 23 غير المشفر نهائياً.",
          },
          quiz: {
            questionAr: "ما المبدأ الأساسي لمعمارية Zero Trust في أمن الشبكات؟",
            optionsAr: [
              "الثقة التلقائية بكل الأجهزة داخل الشبكة المحلية",
              "عدم الثقة الافتراضية والتحقق من كل طلب ومستخدم دائماً",
              "إيقاف التشفير لتسريع الشبكة الداخلية",
              "فتح جميع المنافذ بين السيرفرات",
            ],
            correctIndex: 1,
            explanationAr:
              "معمارية Zero Trust تفترض وجود تهديد دائم وتتحقق من الهوية والصلاحية والتشفير في كل اتصال داخلي وخارجي.",
          },
        },
      ],
    },
    {
      slug: "cloud-sdn-wireless-5g",
      trackSlug: "cisco-security-cloud",
      titleAr: "الشبكات السحابية و SDN والشبكات اللاسلكية 5G و Wi-Fi 7 و IoT",
      titleEn: "Cloud Networking, SDN, 5G & IoT Networks",
      subtitleAr: "مستقبل الشبكات القابلة للبرمجة والبنية السحابية AWS/GCP",
      descriptionAr:
        "استكشف الشبكات المعرفة بالبرمجيات SDN وبروتوكول OpenFlow، وشبكات السحابة VPC و Load Balancers، وتقنيات الواي فاي الحديثة وشبكات الجيل الخامس 5G.",
      level: "متوسط",
      language: "Networking",
      aiInstructorName: "نور AI — مهندس الشبكات الذكي",
      aiInstructorRole: "مهندس سحابة وشبكات الجيل الخامس",
      durationMinutes: 140,
      rating: "4.8",
      enrolledCount: 2140,
      isFeatured: false,
      tags: ["SDN", "Cloud VPC", "Wi-Fi 7", "5G", "IoT"],
      orderIndex: 4,
      lessons: [
        {
          titleAr: "الشبكات المعرفة بالبرمجيات SDN وفصل التحكم عن البيانات",
          titleEn: "SDN Architecture: Control Plane vs Data Plane",
          durationSeconds: 58,
          aiSummaryAr:
            "كيف حولت تقنية SDN الشبكات من إعدادات يدوية متفرقة إلى شبكة مركزية ذكية تدار برمجياً كالكود.",
          narrationScriptAr:
            "في الشبكات التقليدية يمتلك كل راوتر عقل توجيه منفصل. أما في SDN فنفصل مستوى التحكم Control Plane في متحكم مركزي ذكي يبرمج مئات السويتشات في لحظة واحدة.",
          videoScenes: [
            {
              startSec: 0,
              endSec: 32,
              sceneType: "diagram",
              titleAr: "هيكلية SDN والسحابة",
              subtitleAr: "التحكم المركزي وتوزيع الأحمال السحابي",
              narrationAr:
                "المتحكم المركزي يتواصل مع طبقة التطبيقات عبر Northbound APIs، ومع السويتشات عبر بروتوكول OpenFlow أو NETCONF.",
              bulletPointsAr: [
                "Control Plane مركزي قابل للبرمجة والذكاء الاصطناعي",
                "Data Plane فائق السرعة لتمرير الحزم",
                "تقسيم الشبكة السحابية VPC إلى Subnets عامة وخاصة",
              ],
              diagramType: "sdn-cloud",
            },
            {
              startSec: 32,
              endSec: 58,
              sceneType: "code",
              titleAr: "توصيف شبكة سحابية كـ كود (Network as Code)",
              subtitleAr: "تعريف قواعد التوجيه بـ YAML/JSON",
              narrationAr:
                "اليوم نكتب الشبكة كملف برمجي! يقرأ المتحكم السياسة ويطبقها تلقائياً على جميع العقد السحابية.",
              bulletPointsAr: [
                "إعادة إنتاج البنية التحتية في ثوانٍ",
                "تقليل الأخطاء البشرية بنسبة 90%",
              ],
              codeLang: "json",
              codeSnippet: `{
  "sdn_policy": "ai-traffic-optimizer",
  "vpc_cidr": "10.20.0.0/16",
  "routes": [
    { "service": "video-ai", "priority": "ultra-low-latency", "slice": "5G-URLLC" }
  ]
}`,
              highlightLines: [2, 5],
            },
          ],
          codeExercise: {
            titleAr: "مختبر: محاكاة متحكم SDN لتوجيه المسارات",
            language: "python",
            starterCode: `links = {"path_A": {"latency_ms": 12, "load": 0.85}, "path_B": {"latency_ms": 8, "load": 0.30}}
best = min(links.items(), key=lambda x: x[1]["latency_ms"] * (1 + x[1]["load"]))
print("SDN Controller selected:", best[0])`,
            expectedOutput: "SDN Controller selected: path_B",
            aiExplanationAr:
              "يقوم متحكم SDN الذكي بحساب وزن كل مسار بناءً على زمن الاستجابة ونسبة الازدحام، ليختار path_B تلقائياً.",
          },
          quiz: {
            questionAr: "ما الفكرة الجوهرية في الشبكات المعرفة بالبرمجيات (SDN)؟",
            optionsAr: [
              "إلغاء عناوين IP نهائياً",
              "فصل مستوى التحكم (Control Plane) عن مستوى تمرير البيانات (Data Plane)",
              "استبدال الألياف الضوئية بكابلات نحاسية",
              "منع الاتصال اللاسلكي",
            ],
            correctIndex: 1,
            explanationAr:
              "SDN تفصل عقل التحكم المركزي عن أجهزة تمرير الحزم، مما يتيح أتمتة الشبكة بالكامل وتوجيهها بالذكاء الاصطناعي.",
          },
        },
      ],
    },
    {
      slug: "python-network-automation-ai",
      trackSlug: "network-programming",
      titleAr: "برمجة الشبكات وأتمتتها بالبايثون: Sockets و AsyncIO و AI",
      titleEn: "Python Network Programming, Sockets & AI Automation",
      subtitleAr: "ابنِ خوادم TCP/UDP وبوتات فحص وتشخيص الشبكات بالذكاء الاصطناعي",
      descriptionAr:
        "تعلم برمجة المقابس Sockets وبناء خوادم متزامنة وعملاء HTTP/WebSocket، وأتمتة إدارة أجهزة الشبكة باستخدام Python و Netmiko وتحليل السجلات بالذكاء الاصطناعي.",
      level: "متوسط",
      language: "Python",
      aiInstructorName: "كودا AI — معلم البرمجة الذكي",
      aiInstructorRole: "خبير بايثون وهندسة الشبكات",
      durationMinutes: 165,
      rating: "4.9",
      enrolledCount: 3420,
      isFeatured: true,
      tags: ["Python", "Sockets", "AsyncIO", "Netmiko", "Automation"],
      orderIndex: 5,
      lessons: [
        {
          titleAr: "برمجة مقابس الشبكة TCP Sockets وبناء خادم تفاعلي",
          titleEn: "TCP Socket Programming in Python",
          durationSeconds: 64,
          aiSummaryAr:
            "كيف تفتح قناة اتصال خام بين برنامجين عبر الشبكة باستخدام مكتبة socket في Python وتبني خادم Echo سريع.",
          narrationScriptAr:
            "المقبس أو Socket هو البوابة البرمجية التي تربط الكود بالشبكة. في بايثون ننشئ Socket، ثم نربطه بعنوان IP ومنفذ عبر bind، ثم نستمع للطلبات عبر listen ونقبل الاتصالات عبر accept.",
          videoScenes: [
            {
              startSec: 0,
              endSec: 26,
              sceneType: "diagram",
              titleAr: "دورة حياة الـ Socket في الخادم والعميل",
              subtitleAr: "socket -> bind -> listen -> accept -> send/recv",
              narrationAr:
                "الخادم ينتظر دائماً عند منفذ محدد، وعندما يطلب العميل الاتصال via connect تكتمل القناة وتبدأ البيانات بالتدفق في الاتجاهين.",
              bulletPointsAr: [
                "AF_INET: استخدام بروتوكول IPv4",
                "SOCK_STREAM: استخدام بروتوكول TCP الموثوق",
                "SOCK_DGRAM: استخدام بروتوكول UDP السريع",
              ],
              diagramType: "socket-flow",
            },
            {
              startSec: 26,
              endSec: 64,
              sceneType: "code",
              titleAr: "بناء خادم TCP نظيف بـ Python",
              subtitleAr: "شرح سطر بسطر بواسطة الذكاء الاصطناعي",
              narrationAr:
                "لاحظ استخدام with لضمان إغلاق المقبس تلقائياً، وقراءة حتى 1024 بايت ثم إرسال الرد مشفراً بصيغة UTF-8.",
              bulletPointsAr: [
                "تشفير النصوص إلى بايتات بـ encode()",
                "فك التشفير عند الاستقبال بـ decode()",
              ],
              codeLang: "python",
              codeSnippet: `import socket

with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as srv:
    srv.bind(("0.0.0.0", 9090))
    srv.listen(5)
    print("خادم الشبكة الذكي يعمل على المنفذ 9090...")
    conn, addr = srv.accept()
    with conn:
        data = conn.recv(1024).decode("utf-8")
        conn.sendall(f"AI-ACK: تم استلام [{data}]".encode("utf-8"))`,
              highlightLines: [3, 4, 7, 10],
            },
          ],
          codeExercise: {
            titleAr: "مختبر: فحص حالة المنافذ (Port Scanner) بأمان",
            language: "python",
            starterCode: `ports = [22, 80, 443, 3306]
open_ports = {80, 443}
for p in ports:
    status = "OPEN" if p in open_ports else "FILTERED"
    print(f"Port {p}: {status}")`,
            expectedOutput:
              "Port 22: FILTERED\nPort 80: OPEN\nPort 443: OPEN\nPort 3306: FILTERED",
            aiExplanationAr:
              "تتحقق الحلقة من حالة المنافذ الأساسية وتطبع تقرير فحص شبكة مرتب للتأكد من إغلاق المنافذ غير المستخدمة.",
          },
          quiz: {
            questionAr: "أي ثابت نمرره لدالة socket() لاستخدام بروتوكول TCP؟",
            optionsAr: [
              "socket.SOCK_DGRAM",
              "socket.SOCK_STREAM",
              "socket.SOCK_RAW_UDP",
              "socket.AF_BLUETOOTH",
            ],
            correctIndex: 1,
            explanationAr:
              "الثابت SOCK_STREAM يمثل قناة تدفق بايتات موثوقة ومرتبة عبر بروتوكول TCP.",
          },
        },
      ],
    },
    {
      slug: "python-deep-learning-llm",
      trackSlug: "ai-python-js",
      titleAr: "الذكاء الاصطناعي في Python: الشبكات العصبية و PyTorch و نماذج LLM",
      titleEn: "AI in Python: Neural Networks, PyTorch & LLMs",
      subtitleAr: "شرح الذكاء الاصطناعي من الرياضيات إلى بناء وكلاء المحادثة بلغة بايثون",
      descriptionAr:
        "يشرح لك المعلم الذكي كيفية عمل الخلايا العصبية والانتشار العكسي Backpropagation، وبناء نموذج تصنيف وتوليد نصوص باستخدام Python و PyTorch ومعمارية Transformers.",
      level: "متوسط",
      language: "Python",
      aiInstructorName: "كودا AI — معلم الذكاء الاصطناعي",
      aiInstructorRole: "باحث نماذج لغوية وتعلم عميق",
      durationMinutes: 190,
      rating: "5.0",
      enrolledCount: 6150,
      isFeatured: true,
      tags: ["Python", "PyTorch", "Transformers", "LLM", "RAG"],
      orderIndex: 6,
      lessons: [
        {
          titleAr: "كيف تتعلم الشبكة العصبية؟ شرح الأوزان و PyTorch",
          titleEn: "How Neural Networks Learn in PyTorch",
          durationSeconds: 70,
          aiSummaryAr:
            "فهم مبسط وعميق للخلية العصبية، دالة الخسارة Loss، وتحديث الأوزان عبر Gradient Descent في بايثون.",
          narrationScriptAr:
            "الشبكة العصبية تشبه شبكة مترابطة من المعادلات البسيطة: تضرب المدخلات في أوزان، تضيف انحيازاً، وتمررها عبر دالة تفعيل مثل ReLU. ثم تحسب الخطأ وتعدّل الأوزان لتصبح أدق في كل جولة تدريب.",
          videoScenes: [
            {
              startSec: 0,
              endSec: 28,
              sceneType: "diagram",
              titleAr: "معمارية الشبكة العصبية (Input -> Hidden -> Output)",
              subtitleAr: "تدفق البيانات للأمام وتصحيح الأخطاء للخلف",
              narrationAr:
                "تبدأ البيانات في طبقة الإدخال، وتستخلص الطبقات المخفية الأنماط الذكية، ثم تتنبأ طبقة الإخراج بالنتيجة النهائية.",
              bulletPointsAr: [
                "Forward Pass: حساب التوقع y_hat = W·x + b",
                "Loss Function: قياس الفرق بين التوقع والحقيقة",
                "Backpropagation: تحديث الأوزان عبر المشتقات",
              ],
              diagramType: "neural-net",
            },
            {
              startSec: 28,
              endSec: 70,
              sceneType: "code",
              titleAr: "بناء شبكة عصبية بـ PyTorch في 12 سطراً",
              subtitleAr: "تطبيق عملي نظيف بـ Python",
              narrationAr:
                "باستخدام nn.Module في بايثون، نرث الخصائص الأساسية ونعرف طبقتين خطيتين بينهما دالة التفعيل ReLU.",
              bulletPointsAr: [
                "nn.Linear للتحويلات الخطية",
                "Adam Optimizer لتسريع التقارب",
              ],
              codeLang: "python",
              codeSnippet: `import torch
import torch.nn as nn

class SmartNet(nn.Module):
    def __init__(self):
        super().__init__()
        self.layers = nn.Sequential(
            nn.Linear(4, 16),
            nn.ReLU(),
            nn.Linear(16, 2)
        )
    def forward(self, x):
        return self.layers(x)

model = SmartNet()
print("تم بناء النموذج الذكي بنجاح:", model)`,
              highlightLines: [4, 7, 12],
            },
          ],
          codeExercise: {
            titleAr: "مختبر: خلية عصبية واحدة (Perceptron) من الصفر",
            language: "python",
            starterCode: `inputs = [0.8, 0.4]
weights = [0.6, 0.9]
bias = -0.2
z = sum(i * w for i, w in zip(inputs, weights)) + bias
output = max(0, z)  # ReLU
print(f"z={z:.2f}, ReLU_Output={output:.2f}")`,
            expectedOutput: "z=0.64, ReLU_Output=0.64",
            aiExplanationAr:
              "تضرب الخلية كل مدخل في وزنه (0.8*0.6 + 0.4*0.9 = 0.84) ثم تطرح الانحياز 0.2 ليصبح الناتج 0.64، وبما أنه موجب تمرره دالة ReLU كما هو.",
          },
          quiz: {
            questionAr: "ما وظيفة دالة التفعيل (مثل ReLU) داخل الشبكة العصبية؟",
            optionsAr: [
              "إضافة اللاخطية لتمكين الشبكة من تعلم أنماط معقدة",
              "حذف جميع الأوزان السالبة من الذاكرة نهائياً",
              "تحويل بايثون إلى لغة C++",
              "إغلاق اتصال الشبكة",
            ],
            correctIndex: 0,
            explanationAr:
              "بدون دوال التفعيل اللاخطية، ستتحول أي شبكة عميقة مهما زادت طبقاتها إلى مجرد معادلة خطية واحدة.",
          },
        },
      ],
    },
    {
      slug: "js-ts-ai-websockets",
      trackSlug: "ai-python-js",
      titleAr: "الذكاء الاصطناعي والاتصال اللحظي بـ JavaScript و TypeScript",
      titleEn: "AI & Real-Time Networking in JavaScript / TypeScript",
      subtitleAr: "تشغيل النماذج في المتصفح بـ TensorFlow.js وبناء بث AI عبر WebSockets",
      descriptionAr:
        "شرح تفصيلي لكيفية بناء تطبيقات ذكاء اصطناعي تفاعلية في JavaScript و TypeScript: البث الحي للاستجابات Streaming، الـ WebSockets، وتشغيل نماذج الذكاء الاصطناعي داخل المتصفح و Node.js.",
      level: "مبتدئ",
      language: "JavaScript",
      aiInstructorName: "كودا AI — معلم لغات الويب",
      aiInstructorRole: "خبير TypeScript والذكاء الاصطناعي للويب",
      durationMinutes: 150,
      rating: "4.9",
      enrolledCount: 4190,
      isFeatured: true,
      tags: ["TypeScript", "JavaScript", "WebSockets", "TensorFlow.js", "LLM Stream"],
      orderIndex: 7,
      lessons: [
        {
          titleAr: "بث ردود الذكاء الاصطناعي لحظياً عبر TypeScript و WebSockets",
          titleEn: "Streaming AI Responses & TensorFlow.js",
          durationSeconds: 60,
          aiSummaryAr:
            "كيف تنشئ تدفق بيانات AI Token-by-Token في TypeScript باستخدام Async Generators و WebSockets.",
          narrationScriptAr:
            "في تطبيقات الويب الحديثة لا ينتظر المستخدم انتهاء النموذج من كتابة ألف كلمة؛ بل نستخدم Streaming عبر WebSockets أو Server-Sent Events في TypeScript لعرض كل كلمة فور توليدها.",
          videoScenes: [
            {
              startSec: 0,
              endSec: 25,
              sceneType: "diagram",
              titleAr: "تدفق بيانات الذكاء الاصطناعي عبر الويب",
              subtitleAr: "من Prompt المستخدم إلى Streaming Tokens",
              narrationAr:
                "يمر الطلب عبر API إلى محرك الاستدلال، ثم تعود التوكنز متتابعة عبر اتصال مفتوح منخفض التأخير.",
              bulletPointsAr: [
                "Full-Duplex عبر WebSockets",
                "تشغيل نماذج خفيفة محلياً بـ WebGPU & TensorFlow.js",
              ],
              diagramType: "llm-pipeline",
            },
            {
              startSec: 25,
              endSec: 60,
              sceneType: "code",
              titleAr: "دالة بث AI Token Stream في TypeScript",
              subtitleAr: "AsyncGenerator نظيف وآمن الأنواع",
              narrationAr:
                "هذا المثال يوضح كيف تستخدم TypeScript لبناء مولد غير متزامن يبث كل كلمة في الوقت الحقيقي مع فحص الأنواع الصارم.",
              bulletPointsAr: [
                "async function* لإرجاع تدفق متتابع",
                "العمل في Node.js والمتصفح والـ Edge",
              ],
              codeLang: "typescript",
              codeSnippet: `async function* streamAiExplanation(topic: string): AsyncGenerator<string> {
  const tokens = ["تحليل", topic, "يعتمد", "على", "الشبكات", "العصبية."];
  for (const token of tokens) {
    await new Promise((r) => setTimeout(r, 10));
    yield token;
  }
}

(async () => {
  let out = "";
  for await (const t of streamAiExplanation("الشبكات")) out += t + " ";
  console.log(out.trim());
})();`,
              highlightLines: [1, 5, 11],
            },
          ],
          codeExercise: {
            titleAr: "مختبر: حساب التشابه الدلالي (Cosine Similarity) في JS",
            language: "javascript",
            starterCode: `function cosineSim(a, b) {
  const dot = a.reduce((s, v, i) => s + v * b[i], 0);
  const magA = Math.hypot(...a), magB = Math.hypot(...b);
  return (dot / (magA * magB)).toFixed(3);
}
console.log("Similarity:", cosineSim([0.9, 0.2, 0.1], [0.85, 0.25, 0.15]));`,
            expectedOutput: "Similarity: 0.996",
            aiExplanationAr:
              "تُستخدم دالة Cosine Similarity في محركات البحث الذكية RAG لحساب مدى تقارب معنى جملتين ممثلتين كمتجهات Embeddings.",
          },
          quiz: {
            questionAr:
              "ما التقنية الأنسب لعرض إجابة الذكاء الاصطناعي كلمة بكلمة فور توليدها في المتصفح؟",
            optionsAr: [
              "إعادة تحميل الصفحة كل 5 ثوانٍ",
              "البث التدريجي Streaming (SSE أو WebSockets)",
              "تخزين الرد في ملف CSV",
              "تعطيل JavaScript",
            ],
            correctIndex: 1,
            explanationAr:
              "البث التدريجي عبر SSE أو WebSockets يقلل زمن الانتظار المُدرَك ويعرض التوكنز فور صدورها من النموذج.",
          },
        },
      ],
    },
    {
      slug: "cpp-high-speed-ai-packets",
      trackSlug: "ai-systems-languages",
      titleAr: "الذكاء الاصطناعي فائق السرعة والشبكات بلغة C++ (ONNX & LibTorch)",
      titleEn: "High-Performance AI & Packet Engines in C++",
      subtitleAr: "عندما تحتاج أجزاء من الميكروثانية لتشغيل الشبكات العصبية وفحص الحزم",
      descriptionAr:
        "لماذا يعتمد قلب TensorFlow و PyTorch وشبكات الألعاب والموجهات على C++؟ تعلم إدارة الذاكرة الصفرية، الاستدلال السريع عبر ONNX Runtime، ودمج الذكاء الاصطناعي في C++20.",
      level: "متقدم",
      language: "C++",
      aiInstructorName: "كودا AI — مهندس الأنظمة الذكي",
      aiInstructorRole: "خبير C++ والأداء الفائق",
      durationMinutes: 185,
      rating: "4.9",
      enrolledCount: 2340,
      isFeatured: false,
      tags: ["C++20", "ONNX Runtime", "LibTorch", "SIMD", "Zero-Copy"],
      orderIndex: 8,
      lessons: [
        {
          titleAr: "الاستدلال العصبي السريع وتوجيه الحزم في C++",
          titleEn: "Neural Inference & Zero-Copy Networking in C++",
          durationSeconds: 62,
          aiSummaryAr:
            "كيف تحقق C++ سرعة مضاعفة بمرات عديدة عبر الذاكرة المتجاورة SIMD و LibTorch في بيئات الإنتاج الحرجة.",
          narrationScriptAr:
            "لماذا تكتب محركات الذكاء الاصطناعي نفسها بلغة C++؟ لأن العمليات المصفوفية تحتاج تحكماً دقيقاً بالذاكرة والـ Cache وتعليمات SIMD. سنتعلم كتابة ضرب مصفوفات عصبية نظيف وآمن بـ C++ الحديث.",
          videoScenes: [
            {
              startSec: 0,
              endSec: 26,
              sceneType: "diagram",
              titleAr: "لماذا C++ هي محرك الذكاء الاصطناعي العالمي؟",
              subtitleAr: "مقارنة الأداء عبر اللغات",
              narrationAr:
                "عند استدعاء دالة في بايثون، يتم تنفيذ الحساب الفعلي تحت الغطاء بواسطة نواة مكتوبة بـ C++ و CUDA على كروت الشاشة.",
              bulletPointsAr: [
                "تحكم مباشر في L1/L2 CPU Cache",
                "تشغيل نماذج PyTorch بدون Python عبر LibTorch/ONNX",
                "مثالي للأنظمة المدمجة والسيارات الذاتية والراوترات",
              ],
              diagramType: "multi-lang-ai",
            },
            {
              startSec: 26,
              endSec: 62,
              sceneType: "code",
              titleAr: "تطبيق طبقة عصبية سريعة بـ C++20",
              subtitleAr: "استخدام std::vector و std::inner_product",
              narrationAr:
                "لاحظ بساطة الكود الحديث في C++20: نمرر المصفوفات بالمرجع الثابت const& لتجنب نسخ الذاكرة وتحقيق سرعة قصوى.",
              bulletPointsAr: [
                "صفر نسخ غير ضروري للذاكرة",
                "دالة ReLU مدمجة inline",
              ],
              codeLang: "cpp",
              codeSnippet: `#include <iostream>
#include <vector>
#include <numeric>
#include <algorithm>

double neuron_forward(const std::vector<double>& x,
                      const std::vector<double>& w, double bias) {
    double z = std::inner_product(x.begin(), x.end(), w.begin(), bias);
    return std::max(0.0, z); // ReLU
}

int main() {
    std::cout << "C++ AI Output: "
              << neuron_forward({0.9, 0.5}, {0.7, 0.8}, -0.1) << "\\n";
}`,
              highlightLines: [6, 8, 9],
            },
          ],
          codeExercise: {
            titleAr: "مختبر: محاكاة مصنف ذكي لحزم الشبكة بـ C++",
            language: "cpp",
            starterCode: `#include <iostream>
int main() {
    double score = 0.88;
    std::cout << (score > 0.75 ? "ANOMALY_BLOCKED" : "NORMAL_TRAFFIC") << "\\n";
    return 0;
}`,
            expectedOutput: "ANOMALY_BLOCKED",
            aiExplanationAr:
              "يقوم النموذج المدمج داخل جدار الحماية المكتوب بـ C++ بتقييم خطورة الحزمة في أجزاء من الميكروثانية وحظر الشاذ فوراً.",
          },
          quiz: {
            questionAr: "ما السبب الرئيسي لاستخدام C++ في قلب مكتبات مثل PyTorch؟",
            optionsAr: [
              "لأنها لا تحتاج إلى مترجم Compiler",
              "التحكم الدقيق بالذاكرة والـ Cache والأداء الفائق للحسابات المصفوفية",
              "لأنها تعمل فقط في المتصفح",
              "لأنها لا تدعم الدوال",
            ],
            correctIndex: 1,
            explanationAr:
              "توفر C++ تحكماً منخفض المستوى بالذاكرة وموازاة المعالج وكروت الشاشة CUDA، وهو ما تتطلبه الشبكات العصبية.",
          },
        },
      ],
    },
    {
      slug: "rust-ai-async-networking",
      trackSlug: "ai-systems-languages",
      titleAr: "الذكاء الاصطناعي الآمن وخوادم الشبكات بـ Rust (Candle & Tokio)",
      titleEn: "Safe AI & Async Networking in Rust",
      subtitleAr: "أداء C++ بدون أخطاء الذاكرة مع مكتبة Candle من HuggingFace و Tokio",
      descriptionAr:
        "اكتشف لماذا تتجه كبرى شركات السحابة والذكاء الاصطناعي إلى Rust: بناء خوادم شبكات غير متزامنة بـ Tokio، وتشغيل نماذج LLM محلياً بأمان تام عبر مكتبة Candle و Burn.",
      level: "متقدم",
      language: "Rust",
      aiInstructorName: "كودا AI — مهندس الأنظمة الذكي",
      aiInstructorRole: "خبير Rust والأنظمة الموزعة",
      durationMinutes: 170,
      rating: "4.9",
      enrolledCount: 2510,
      isFeatured: true,
      tags: ["Rust", "Candle", "Tokio", "Memory Safety", "LLM"],
      orderIndex: 9,
      lessons: [
        {
          titleAr: "بناء خادم استدلال AI آمن ومتزامن بلغة Rust",
          titleEn: "Concurrent AI Inference Server in Rust",
          durationSeconds: 60,
          aiSummaryAr:
            "كيف تضمن نظام Ownership في Rust خلو خادم الشبكة والذكاء الاصطناعي من سباقات البيانات Data Races.",
          narrationScriptAr:
            "تجمع Rust بين سرعة C++ وأمان الذاكرة وقت الترجمة. في الذكاء الاصطناعي نستخدم إطار Candle لتشغيل النماذج، وإطار Tokio لاستقبال عشرات الآلاف من اتصالات الشبكة في وقت واحد.",
          videoScenes: [
            {
              startSec: 0,
              endSec: 25,
              sceneType: "concept",
              titleAr: "الثورة المزدوجة: Rust في الشبكات والذكاء الاصطناعي",
              subtitleAr: "Zero-Cost Abstractions + Fearless Concurrency",
              narrationAr:
                "بدون Garbage Collector ودون أخطاء Segmentation Fault، تبني Rust بروكسيات شبكة فائقة السرعة ومكتبات Tokenizers التي يعتمد عليها عالم LLM.",
              bulletPointsAr: [
                "مكتبة HuggingFace Tokenizers مكتوبة بـ Rust",
                "إطار Candle لتشغيل Llama و Mistral بسرعة مذهلة",
                "إطار Tokio للشبكات غير المتزامنة عالية التزامن",
              ],
            },
            {
              startSec: 25,
              endSec: 60,
              sceneType: "code",
              titleAr: "تطبيق دالة Softmax آمنة في Rust",
              subtitleAr: "تحويل المخرجات العصبية إلى احتمالات",
              narrationAr:
                "تأمل أمان Rust: استخدام Iterators المدمجة يحول مخرجات النموذج إلى توزيع احتمالي مجموعها 1.0 دون أي مؤشر غير آمن.",
              bulletPointsAr: [
                "معالجة مستقرة عددياً بطرح القيمة القصوى",
                "مصفوفات محمية بحدود آمنة",
              ],
              codeLang: "rust",
              codeSnippet: `fn softmax(logits: &[f64]) -> Vec<f64> {
    let max_val = logits.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
    let exps: Vec<f64> = logits.iter().map(|x| (x - max_val).exp()).collect();
    let sum: f64 = exps.iter().sum();
    exps.into_iter().map(|e| e / sum).collect()
}

fn main() {
    let probs = softmax(&[2.0, 1.0, 0.1]);
    println!("Rust AI Probs: {:.2?}", probs);
}`,
              highlightLines: [1, 3, 5],
            },
          ],
          codeExercise: {
            titleAr: "مختبر: تصنيف أولوية حزمة شبكة في Rust",
            language: "rust",
            starterCode: `fn main() {
    let ai_confidence = 0.94;
    let route = if ai_confidence > 0.9 { "FAST_LANE" } else { "STANDARD" };
    println!("Rust Router Decision: {}", route);
}`,
            expectedOutput: "Rust Router Decision: FAST_LANE",
            aiExplanationAr:
              "يُتخذ قرار التوجيه بتعبيرات شرطية نظيفة وتُفحص كل الأنواع وقت الترجمة Compile-Time.",
          },
          quiz: {
            questionAr: "أي مكتبة مشهورة تُستخدم في Rust لبناء خوادم الشبكات غير المتزامنة؟",
            optionsAr: ["Django", "Tokio", "Spring Boot", "Pandas"],
            correctIndex: 1,
            explanationAr:
              "Tokio هو بيئة التشغيل القياسية غير المتزامنة (Async Runtime) لبرمجة الشبكات والخدمات الموزعة في لغة Rust.",
          },
        },
      ],
    },
    {
      slug: "go-microservices-ai-gateways",
      trackSlug: "ai-systems-languages",
      titleAr: "بوابات الذكاء الاصطناعي والخدمات الموزعة بلغة Go (Golang)",
      titleEn: "AI Gateways & Distributed Networking in Go",
      subtitleAr: "ابنِ AI API Gateway وخدمات gRPC متوازية بـ Goroutines",
      descriptionAr:
        "لغة Go هي لغة السحابة و Kubernetes و Docker! تعلّم استخدام Goroutines و Channels لبناء بوابات ذكاء اصطناعي توزع الطلبات وتدمج مع نماذج التعلم الآلي عبر GoMLX و gRPC.",
      level: "متوسط",
      language: "Go",
      aiInstructorName: "كودا AI — معلم السحابة الذكي",
      aiInstructorRole: "مهندس خدمات موزعة و Go",
      durationMinutes: 135,
      rating: "4.8",
      enrolledCount: 2290,
      isFeatured: false,
      tags: ["Golang", "Goroutines", "gRPC", "AI Gateway", "Kubernetes"],
      orderIndex: 10,
      lessons: [
        {
          titleAr: "إدارة آلاف طلبات الذكاء الاصطناعي بالتوازي عبر Goroutines",
          titleEn: "Parallel AI Request Orchestration with Goroutines",
          durationSeconds: 56,
          aiSummaryAr:
            "كيف ترسل استعلامات متوازية لعدة نماذج ذكاء اصطناعي وتجمع أسرع رد موثوق باستخدام Channels في Go.",
          narrationScriptAr:
            "تتميز Go ببساطتها وقوة Goroutines الخفيفة جداً. في بوابات الذكاء الاصطناعي نستخدم Go لاستدعاء عدة نماذج أو مصادر RAG في نفس اللحظة وجمع النتائج في القناة Channel.",
          videoScenes: [
            {
              startSec: 0,
              endSec: 56,
              sceneType: "code",
              titleAr: "تشغيل استدلال متوازٍ بـ Goroutines و Channels",
              subtitleAr: "سرعة Go في تنسيق طلبات الشبكة",
              narrationAr:
                "بإضافة كلمة go قبل الدالة تبدأ مهمة متوازية بتكلفة 2 كيلوبايت فقط من الذاكرة، وترسل النتيجة إلى القناة فور جاهزيتها.",
              bulletPointsAr: [
                "توازي سهل وخفيف بـ go func()",
                "مزامنة آمنة عبر القنوات Channels",
              ],
              codeLang: "go",
              codeSnippet: `package main
import "fmt"

func queryModel(name string, ch chan<- string) {
    ch <- fmt.Sprintf("رد النموذج [%s]: تحليل الشبكة سليم 99%%", name)
}

func main() {
    ch := make(chan string, 2)
    go queryModel("NetGPT-Fast", ch)
    go queryModel("PacketVision", ch)
    fmt.Println(<-ch)
    fmt.Println(<-ch)
}`,
              highlightLines: [4, 10, 11],
            },
          ],
          codeExercise: {
            titleAr: "مختبر: موازن أحمال بسيط (Load Balancer) في Go",
            language: "go",
            starterCode: `package main
import "fmt"
func main() {
    nodes := []string{"ai-node-1", "ai-node-2", "ai-node-3"}
    for req := 0; req < 4; req++ {
        fmt.Println("Req", req, "->", nodes[req%len(nodes)])
    }
}`,
            expectedOutput:
              "Req 0 -> ai-node-1\nReq 1 -> ai-node-2\nReq 2 -> ai-node-3\nReq 3 -> ai-node-1",
            aiExplanationAr:
              "خوارزمية Round-Robin تستخدم باقي القسمة لتوزيع طلبات الذكاء الاصطناعي بالتساوي على العقد المتاحة.",
          },
          quiz: {
            questionAr: "ما الأداة الأساسية للتواصل بين مهام Goroutines بأمان في لغة Go؟",
            optionsAr: ["Channels", "Pointers Only", "CSS Grid", "SQL Joins"],
            correctIndex: 0,
            explanationAr:
              "تتبنى لغة Go مبدأ: لا تتواصل عبر مشاركة الذاكرة، بل شارك الذاكرة عبر التواصل بالقنوات (Channels).",
          },
        },
      ],
    },
    {
      slug: "java-csharp-enterprise-ai",
      trackSlug: "ai-systems-languages",
      titleAr: "الذكاء الاصطناعي في لغات المؤسسات: Java (Spring AI) و C# (ML.NET)",
      titleEn: "Enterprise AI in Java (Spring AI) & C# (ML.NET / Semantic Kernel)",
      subtitleAr: "دمج نماذج الذكاء الاصطناعي في الأنظمة البنكية والمؤسسية الكبرى",
      descriptionAr:
        "تعلم كيف تبني خدمات ذكاء اصطناعي وشبكات مؤسسية قوية باستخدام Java 21 (Virtual Threads & Spring AI) و C# (.NET 9 & Semantic Kernel & ML.NET).",
      level: "متوسط",
      language: "Java / C#",
      aiInstructorName: "كودا AI — مهندس المؤسسات الذكي",
      aiInstructorRole: "خبير Java و .NET والذكاء الاصطناعي",
      durationMinutes: 160,
      rating: "4.8",
      enrolledCount: 1980,
      isFeatured: false,
      tags: ["Java", "Spring AI", "C#", "ML.NET", "Semantic Kernel"],
      orderIndex: 11,
      lessons: [
        {
          titleAr: "ربط النماذج الذكية في Java و C# بوضوح واحتراف",
          titleEn: "AI Pipelines in Java Spring AI & C# Semantic Kernel",
          durationSeconds: 58,
          aiSummaryAr:
            "مقارنة عملية لطريقة استدعاء وكلاء الذكاء الاصطناعي وإدارة الذاكرة السياقية في بيئتي Java و C#.",
          narrationScriptAr:
            "في الأنظمة المؤسسية الكبرى لا نعيد كتابة النظام ببايثون، بل نستخدم Spring AI في جافا و Semantic Kernel أو ML.NET في سي شارب لدمج الذكاء الاصطناعي مباشرة مع خدمات الشركة وقواعد بياناتها.",
          videoScenes: [
            {
              startSec: 0,
              endSec: 30,
              sceneType: "code",
              titleAr: "خدمة ذكاء اصطناعي نظيفة بلغة Java",
              subtitleAr: "استخدام Spring AI ChatClient",
              narrationAr:
                "في جافا مع Spring AI، تحقن ChatClient كخدمة جاهزة وترسل السياق والتعليمات بصياغة سلسة Fluent API.",
              bulletPointsAr: [
                "دعم مدمج للـ Prompt Templates و RAG",
                "أداء عالٍ مع Java 21 Virtual Threads",
              ],
              codeLang: "java",
              codeSnippet: `public class NetworkAiAdvisor {
    public String analyzeLatency(int ms) {
        if (ms > 120) return "تحذير: اختناق محتمل في مسار التوجيه";
        return "أداء الشبكة ممتاز: " + ms + "ms";
    }
    public static void main(String[] args) {
        System.out.println(new NetworkAiAdvisor().analyzeLatency(42));
    }
}`,
              highlightLines: [2, 3, 7],
            },
            {
              startSec: 30,
              endSec: 58,
              sceneType: "code",
              titleAr: "تنبؤ الذكاء الاصطناعي بلغة C# و ML.NET",
              subtitleAr: "تحليل بيانات الشبكة داخل .NET",
              narrationAr:
                "وفي C# يتيح Semantic Kernel و ML.NET تدريب وتشغيل نماذج التصنيف والتلخيص مباشرة داخل تطبيقات ASP.NET Core و SignalR.",
              bulletPointsAr: [
                "تكامل قوي مع SignalR للشبكات اللحظية",
                "أنواع بيانات صارمة وموثوقية عالية",
              ],
              codeLang: "csharp",
              codeSnippet: `using System;
record PacketMetric(string Protocol, double RiskScore);

var metric = new PacketMetric("HTTPS", 0.04);
Console.WriteLine($"[C# AI] {metric.Protocol} -> {(metric.RiskScore < 0.2 ? "آمن" : "مشبوه")}");`,
              highlightLines: [2, 4, 5],
            },
          ],
          codeExercise: {
            titleAr: "مختبر: تقييم جودة الشبكة بـ Java",
            language: "java",
            starterCode: `public class Main {
    public static void main(String[] args) {
        double packetLoss = 0.01;
        System.out.println(packetLoss < 0.05 ? "SLA_PASSED" : "SLA_WARNING");
    }
}`,
            expectedOutput: "SLA_PASSED",
            aiExplanationAr:
              "تراقب الخدمة اتفاقية مستوى الخدمة SLA وتطلق تنبيهاً فورياً إذا تجاوز فقدان الحزم 5%.",
          },
          quiz: {
            questionAr:
              "ما إطار العمل الرسمي من مايكروسوفت لتنسيق وكلاء الذكاء الاصطناعي والنماذج اللغوية في C#؟",
            optionsAr: ["Semantic Kernel", "Laravel", "Express.js", "NumPy"],
            correctIndex: 0,
            explanationAr:
              "Semantic Kernel هو الإطار المخصص من مايكروسوفت لبناء وكلاء الذكاء الاصطناعي في C# و .NET.",
          },
        },
      ],
    },
    {
      slug: "sql-swift-php-mobile-ai",
      trackSlug: "ai-python-js",
      titleAr: "الذكاء الاصطناعي في SQL (pgvector) و Swift و Kotlin و PHP",
      titleEn: "AI in SQL pgvector, Swift CoreML, Kotlin & PHP",
      subtitleAr: "اكتمل بكل لغات البرمجة: البحث الدلالي في SQL والذكاء المحلي على الهواتف والويب",
      descriptionAr:
        "لأن الذكاء الاصطناعي يشمل كل لغات البرمجة: تعلم البحث المتجهي في PostgreSQL pgvector، وتشغيل النماذج على iOS بـ Swift CoreML، و Android بـ Kotlin، وربط واجهات الذكاء الاصطناعي في PHP.",
      level: "مبتدئ",
      language: "SQL / Swift / PHP",
      aiInstructorName: "كودا AI — معلم تعدد اللغات",
      aiInstructorRole: "خبير قواعد البيانات وتطبيقات الجوال",
      durationMinutes: 130,
      rating: "4.9",
      enrolledCount: 2740,
      isFeatured: false,
      tags: ["SQL pgvector", "Swift CoreML", "Kotlin", "PHP", "RAG"],
      orderIndex: 12,
      lessons: [
        {
          titleAr: "البحث الدلالي في SQL pgvector وتشغيل AI في Swift و PHP",
          titleEn: "Vector Search in SQL & On-Device AI in Swift/PHP",
          durationSeconds: 60,
          aiSummaryAr:
            "كيف تحول قاعدة بيانات PostgreSQL إلى ذاكرة ذكاء اصطناعي عبر SQL، وكيف تستدعي النماذج من Swift و PHP.",
          narrationScriptAr:
            "لا يقتصر الذكاء الاصطناعي على بايثون! في PostgreSQL نبحث بالمعنى باستخدام SQL وإضافة pgvector، وفي هواتف آيفون نستخدم Swift مع CoreML بدون إنترنت، وفي خوادم الويب نربط PHP بواجهات الذكاء الاصطناعي بسهولة.",
          videoScenes: [
            {
              startSec: 0,
              endSec: 30,
              sceneType: "code",
              titleAr: "البحث بالمعنى داخل PostgreSQL بـ SQL",
              subtitleAr: "أقرب 3 دروس متشابهة دلالياً",
              narrationAr:
                "العامل <-> في pgvector يحسب المسافة المتجهية بين سؤال الطالب ومحتوى الدروس في أجزاء من الثانية داخل قاعدة البيانات.",
              bulletPointsAr: [
                "تخزين Embeddings مباشرة بجانب بياناتك",
                "فهرسة سريعة HNSW لملايين المتجهات",
              ],
              codeLang: "sql",
              codeSnippet: `SELECT title_ar, 1 - (embedding <=> '[0.12, 0.88, 0.41]') AS similarity
FROM ai_knowledge_base
ORDER BY embedding <=> '[0.12, 0.88, 0.41]'
LIMIT 3;`,
              highlightLines: [1, 3],
            },
            {
              startSec: 30,
              endSec: 60,
              sceneType: "code",
              titleAr: "منسق طلبات AI بلغة PHP و Swift",
              subtitleAr: "التكامل السلس في الويب والهاتف",
              narrationAr:
                "سواء كنت مطور PHP تبني موقعاً أو مطور Swift تبني تطبيق iOS، المبدأ واحد: تمثيل البيانات، إرسال الطلب أو تشغيل النموذج، وعرض النتيجة للمستخدم.",
              bulletPointsAr: [
                "PHP 8.3: معالجة سريعة لردود JSON",
                "Swift: تشغيل CoreML على المعالج العصبي Neural Engine",
              ],
              codeLang: "swift",
              codeSnippet: `// Swift - تقييم ذكي محلي لحالة الاتصال
struct AiNetworkCheck {
    let latencyMs: Double
    func predictQuality() -> String {
        return latencyMs < 50 ? "مثالي للبث الذكي" : "يحتاج ضغط بيانات"
    }
}
print(AiNetworkCheck(latencyMs: 28).predictQuality())`,
              highlightLines: [4, 5],
            },
          ],
          codeExercise: {
            titleAr: "مختبر: استعلام SQL ذكي لترتيب الدروس",
            language: "sql",
            starterCode: `SELECT 'أساسيات TCP/IP' AS lesson, 0.96 AS ai_match_score
UNION ALL
SELECT 'الذكاء الاصطناعي في Rust', 0.89
ORDER BY ai_match_score DESC;`,
            expectedOutput:
              "lesson: أساسيات TCP/IP | ai_match_score: 0.96\nlesson: الذكاء الاصطناعي في Rust | ai_match_score: 0.89",
            aiExplanationAr:
              "يرتب الاستعلام النتائج تنازلياً حسب درجة التطابق الدلالي المحسوبة من نموذج التضمين.",
          },
          quiz: {
            questionAr:
              "أي إضافة في PostgreSQL تتيح تخزين متجهات الذكاء الاصطناعي والبحث الدلالي بلغة SQL؟",
            optionsAr: ["pgvector", "CSS-Grid", "TCP-Dump", "Socket.io"],
            correctIndex: 0,
            explanationAr:
              "إضافة pgvector تجعل PostgreSQL قاعدة بيانات متجهية قوية لتطبيقات RAG والبحث الدلالي.",
          },
        },
      ],
    },
  ];

  for (const c of seedCourses) {
    const trackId = trackBySlug.get(c.trackSlug);
    if (!trackId) continue;

    const [insertedCourse] = await db
      .insert(courses)
      .values({
        slug: c.slug,
        trackId,
        titleAr: c.titleAr,
        titleEn: c.titleEn,
        subtitleAr: c.subtitleAr,
        descriptionAr: c.descriptionAr,
        level: c.level,
        language: c.language,
        aiInstructorName: c.aiInstructorName,
        aiInstructorRole: c.aiInstructorRole,
        durationMinutes: c.durationMinutes,
        rating: c.rating,
        enrolledCount: c.enrolledCount,
        isFeatured: c.isFeatured,
        tags: c.tags,
        orderIndex: c.orderIndex,
      })
      .returning();

    for (let i = 0; i < c.lessons.length; i++) {
      const l = c.lessons[i];
      const [insertedLesson] = await db
        .insert(lessons)
        .values({
          courseId: insertedCourse.id,
          orderIndex: i + 1,
          titleAr: l.titleAr,
          titleEn: l.titleEn,
          durationSeconds: l.durationSeconds,
          aiSummaryAr: l.aiSummaryAr,
          narrationScriptAr: l.narrationScriptAr,
          videoScenes: l.videoScenes,
          codeExercise: l.codeExercise,
        })
        .returning();

      await db.insert(quizzes).values({
        lessonId: insertedLesson.id,
        questionAr: l.quiz.questionAr,
        optionsAr: l.quiz.optionsAr,
        correctIndex: l.quiz.correctIndex,
        explanationAr: l.quiz.explanationAr,
      });
    }
  }

  // Seed Community Q&A with AI Expert Answers
  await db.insert(communityQuestions).values([
    {
      authorName: "سارة المهندسة",
      category: "شبكات",
      language: "Networking",
      titleAr: "ما الفرق العملي بين Switch الطبقة الثانية و Switch الطبقة الثالثة؟",
      bodyAr:
        "أصمم شبكة لشركة فيها 4 أقسام VLANs، هل أحتاج راوتر منفصل أم يكفي Layer 3 Switch؟",
      aiAnswerAr:
        "إجابة المعلم الذكي (نور AI): Layer 3 Switch يجمع بين سرعة التبديل في الطبقة الثانية (MAC) وقدرة التوجيه السريع عبر العتاد بين شبكات الـ VLANs في الطبقة الثالثة (IP) عبر واجهات SVI، وهو الخيار الأسرع داخل الشبكة المحلية مقارنة بـ Router-on-a-Stick.",
      upvotes: 24,
    },
    {
      authorName: "عمر المطور",
      category: "ذكاء اصطناعي",
      language: "Rust",
      titleAr: "هل أستطيع بناء نظام ذكاء اصطناعي بالكامل بلغة Rust أم أحتاج Python؟",
      bodyAr:
        "أحب سرعة Rust وأمانها، فهل تدعم تشغيل نماذج الذكاء الاصطناعي في الإنتاج؟",
      aiAnswerAr:
        "إجابة المعلم الذكي (كودا AI): نعم بالتأكيد! عادةً تُدرّب النماذج الضخمة في Python/PyTorch ثم تُشغّل في الإنتاج (Inference) عبر Rust باستخدام مكتبة Candle أو Burn أو ort (ONNX Runtime) مع خادم Tokio لتحقيق زمن استجابة منخفض جداً واستهلاك ذاكرة ضئيل.",
      upvotes: 19,
    },
    {
      authorName: "يوسف علاء",
      category: "برمجة",
      language: "Python",
      titleAr: "كيف أستخدم الذكاء الاصطناعي لاكتشاف أعطال الشبكة وهجمات DDoS؟",
      bodyAr:
        "لدي خادم يستقبل آلاف الحزم في الثانية، ما أفضل بنية برمجية لمراقبة الشذوذ؟",
      aiAnswerAr:
        "إجابة المعلم الذكي (نور AI): الأسلوب الاحترافي هو التقاط مؤشرات التدفق (NetFlow / sFlow أو Scapy) واستخراج ميزات مثل معدل حزم SYN و Entropy لعناوين IP المصدر، ثم تمريرها لنموذج Isolation Forest في Python أو ONNX في C++/Go لإطلاق حظر فوري.",
      upvotes: 31,
    },
  ]);
}
