import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Language = "fr" | "en" | "sw" | "zh" | "ar";
type Preferences = {
  language: Language;
  setLanguage: (language: Language) => void;
  dark: boolean;
  setDark: (dark: boolean) => void;
  t: (text: string) => string;
};
const context = createContext<Preferences | null>(null);

const translations: Record<Exclude<Language, "fr">, Record<string, string>> = {
  en: {
    Services: "Services",
    "Niveaux proposés": "Study levels",
    "Les photos proviennent des sites officiels des établissements ou de leurs partenaires institutionnels.":
      "Photos are from the institutions' official websites or institutional partners.",
    Anglais: "English",
    Français: "French",
    "Anglais / Français": "English / French",
    Résidence: "Residency",
    Diplôme: "Diploma",
    "Diplôme professionnel": "Professional diploma",
    Certificat: "Certificate",
    Universités: "Universities",
    Logement: "Housing",
    "Services & packs": "Services & plans",
    Découverte: "Explore Rwanda",
    Connexion: "Sign in",
    Commencer: "Get started",
    Administration: "Admin",
    "Mon espace": "My account",
    Plateforme: "Platform",
    Contact: "Contact",
    "Nous écrire": "Contact us",
    "Kigali, Rwanda": "Kigali, Rwanda",
    "Espace membre": "Member area",
    Inscription: "Create account",
    "Mode sombre": "Dark mode",
    "Mode clair": "Light mode",
    Langue: "Language",
    Orientation: "Study options",
    "Trouvez l'université qui vous correspond.": "Find a university that fits your goals.",
    "Explorez des établissements au Rwanda selon les domaines, niveaux et langues indiqués. Sunrise peut vous aider à préparer les questions et pièces de candidature à vérifier auprès de chaque université.":
      "Explore universities in Rwanda by subject, level and language. Sunrise can help you prepare questions and application documents to confirm with each university.",
    Domaine: "Subject",
    Niveau: "Study level",
    Tous: "All",
    Licence: "Bachelor's",
    Master: "Master's",
    Doctorat: "PhD",
    "établissement(s)": "institutions",
    Publique: "Public",
    Privée: "Private",
    "Vérifier les programmes, admissions et frais directement auprès de l’université.":
      "Confirm programmes, admissions and fees directly with the university.",
    "Visiter le site officiel": "Visit official website",
    "Être accompagné pour candidater →": "Get application support →",
    "Les établissements et programmes présentés sont des repères. Les offres, campus et conditions d’admission évoluent : vérifiez toujours les détails sur le site officiel de l’université.":
      "Universities and programmes shown are a guide. Offers, campuses and admission requirements can change: always confirm details on the university's official website.",
    "Photos des établissements, issues de leurs sites officiels ou de leurs partenaires institutionnels.":
      "Institution photos from official university sites or institutional partners.",
    "Facultés et domaines d’études": "Faculties and study areas",
    "Photo source": "Photo source",
    "Les domaines affichés résument l’offre officielle; les filières exactes, niveaux disponibles, langue d’enseignement, admissions et frais peuvent varier selon le programme.":
      "Fields shown summarize official offerings; exact courses, levels, teaching language, admissions and fees may vary by programme.",
    "Établissements et programmes indicatifs : confirmez les détails sur le site officiel de chaque université.":
      "Universities and programmes are a guide; confirm details on each institution's official site.",
    "Arts et sciences sociales": "Arts and social sciences",
    "Agriculture et foresterie": "Agriculture and forestry",
    "Commerce et économie": "Business and economics",
    Éducation: "Education",
    "Médecine et santé": "Medicine and health sciences",
    "Sciences et technologie": "Science and technology",
    "Génie électrique et informatique": "Electrical and computer engineering",
    "Technologies de l’information": "Information technology",
    "Intelligence artificielle": "Artificial intelligence",
    "Leadership entrepreneurial": "Entrepreneurial leadership",
    "Génie logiciel": "Software engineering",
    "Commerce international": "International business and trade",
    "Santé mondiale": "Global health",
    "Sciences infirmières": "Nursing",
    "Santé publique": "Public health",
    "Sciences infirmières et santé": "Nursing and health sciences",
    "Hôtellerie et tourisme": "Hospitality and tourism",
    "Informatique et médias": "Computing and media studies",
    "Économie et commerce": "Economics and business",
    "Sciences sociales": "Social sciences",
    Management: "Management",
    Communication: "Communications",
    "Compétences professionnelles": "Professional skills",
    "Sciences et technologies de l’information": "Information science and technology",
    "Économie et gestion": "Economics and management",
    "Ingénierie et technologie": "Engineering and technology",
    "Droit et administration publique": "Law and public administration",
    "Sciences de la santé": "Health sciences",
    "Gestion et économie": "Business management and economics",
    Informatique: "Computing and information technology",
    "Programmes de troisième cycle": "Graduate programmes",
    "Informatique et sciences de l’information": "Computing and information sciences",
    "Sciences économiques et gestion": "Economic sciences and management",
    "Études environnementales": "Environmental studies",
  },
  sw: {
    Services: "Huduma",
    "Niveaux proposés": "Ngazi za masomo",
    "Les photos proviennent des sites officiels des établissements ou de leurs partenaires institutionnels.":
      "Picha zimetoka kwenye tovuti rasmi za taasisi au washirika wao.",
    Anglais: "Kiingereza",
    Français: "Kifaransa",
    "Anglais / Français": "Kiingereza / Kifaransa",
    Résidence: "Ukaazi wa kitaaluma",
    Diplôme: "Stashahada",
    "Diplôme professionnel": "Stashahada ya kitaaluma",
    Certificat: "Cheti",
    Universités: "Vyuo vikuu",
    Logement: "Makazi",
    "Services & packs": "Huduma na vifurushi",
    Découverte: "Gundua Rwanda",
    Connexion: "Ingia",
    Commencer: "Anza",
    Administration: "Usimamizi",
    "Mon espace": "Akaunti yangu",
    Plateforme: "Jukwaa",
    Contact: "Mawasiliano",
    "Nous écrire": "Wasiliana nasi",
    "Espace membre": "Eneo la mwanachama",
    Inscription: "Fungua akaunti",
    "Mode sombre": "Hali ya giza",
    "Mode clair": "Hali ya mwanga",
    Langue: "Lugha",
    Orientation: "Mwongozo wa masomo",
    "Trouvez l'université qui vous correspond.": "Pata chuo kikuu kinachokufaa.",
    "Explorez des établissements au Rwanda selon les domaines, niveaux et langues indiqués. Sunrise peut vous aider à préparer les questions et pièces de candidature à vérifier auprès de chaque université.":
      "Chunguza vyuo vikuu nchini Rwanda kulingana na fani, ngazi na lugha. Sunrise inaweza kukusaidia kuandaa maswali na nyaraka za maombi za kuthibitisha na kila chuo.",
    Domaine: "Eneo la masomo",
    Niveau: "Kiwango cha masomo",
    Tous: "Vyote",
    Licence: "Shahada ya kwanza",
    Master: "Shahada ya uzamili",
    Doctorat: "Uzamivu",
    "établissement(s)": "taasisi",
    Publique: "Cha umma",
    Privée: "Cha binafsi",
    "Vérifier les programmes, admissions et frais directement auprès de l’université.":
      "Thibitisha programu, udahili na ada moja kwa moja na chuo kikuu.",
    "Visiter le site officiel": "Tembelea tovuti rasmi",
    "Être accompagné pour candidater →": "Pata usaidizi wa kutuma maombi →",
    "Langue d’enseignement": "Lugha ya kufundishia",
    "Établissements et programmes indicatifs : confirmez les détails sur le site officiel de chaque université.":
      "Taasisi na programu ni mwongozo tu: thibitisha maelezo kwenye tovuti rasmi ya kila chuo.",
    "Facultés et domaines d’études": "Vitivo na maeneo ya masomo",
    "Photo source": "Chanzo cha picha",
    "Les domaines affichés résument l’offre officielle; les filières exactes, niveaux disponibles, langue d’enseignement, admissions et frais peuvent varier selon le programme.":
      "Maeneo yaliyoonyeshwa ni muhtasari wa programu rasmi; kozi, ngazi, lugha, udahili na ada hutofautiana kulingana na programu.",
    "Arts et sciences sociales": "Sanaa na sayansi za jamii",
    "Agriculture et foresterie": "Kilimo na misitu",
    "Commerce et économie": "Biashara na uchumi",
    Éducation: "Elimu",
    "Médecine et santé": "Dawa na afya",
    "Sciences et technologie": "Sayansi na teknolojia",
    "Génie électrique et informatique": "Uhandisi wa umeme na kompyuta",
    "Technologies de l’information": "Teknolojia ya habari",
    "Intelligence artificielle": "Akili unde",
    "Leadership entrepreneurial": "Uongozi wa ujasiriamali",
    "Génie logiciel": "Uhandisi wa programu",
    "Commerce international": "Biashara ya kimataifa",
    "Santé mondiale": "Afya ya kimataifa",
    "Sciences infirmières": "Uuguzi",
    "Santé publique": "Afya ya umma",
    "Sciences infirmières et santé": "Uuguzi na sayansi za afya",
    "Hôtellerie et tourisme": "Ukarimu na utalii",
    "Informatique et médias": "Kompyuta na masomo ya habari",
    "Économie et commerce": "Uchumi na biashara",
    "Sciences sociales": "Sayansi za jamii",
    Management: "Usimamizi",
    Communication: "Mawasiliano",
    "Compétences professionnelles": "Ujuzi wa kitaaluma",
    "Sciences et technologies de l’information": "Sayansi na teknolojia ya habari",
    "Économie et gestion": "Uchumi na usimamizi",
    "Ingénierie et technologie": "Uhandisi na teknolojia",
    "Droit et administration publique": "Sheria na utawala wa umma",
    "Sciences de la santé": "Sayansi za afya",
    "Gestion et économie": "Usimamizi na uchumi",
    Informatique: "Kompyuta na teknolojia ya habari",
    "Programmes de troisième cycle": "Programu za uzamili",
    "Informatique et sciences de l’information": "Kompyuta na sayansi ya habari",
    "Sciences économiques et gestion": "Sayansi ya uchumi na usimamizi",
    "Études environnementales": "Masomo ya mazingira",
  },
  zh: {
    Services: "服务",
    "Niveaux proposés": "学习阶段",
    "Les photos proviennent des sites officiels des établissements ou de leurs partenaires institutionnels.":
      "照片来自院校官方网站或其机构合作伙伴。",
    Anglais: "英语",
    Français: "法语",
    "Anglais / Français": "英语 / 法语",
    Résidence: "住院培训",
    Diplôme: "文凭",
    "Diplôme professionnel": "职业文凭",
    Certificat: "证书",
    Universités: "大学",
    Logement: "住宿",
    "Services & packs": "服务与套餐",
    Découverte: "探索卢旺达",
    Connexion: "登录",
    Commencer: "开始",
    Administration: "管理",
    "Mon espace": "我的账户",
    Plateforme: "平台",
    Contact: "联系",
    "Nous écrire": "联系我们",
    "Espace membre": "会员中心",
    Inscription: "创建账户",
    "Mode sombre": "深色模式",
    "Mode clair": "浅色模式",
    Langue: "语言",
    Orientation: "择校指南",
    "Trouvez l'université qui vous correspond.": "找到适合您的大学。",
    "Explorez des établissements au Rwanda selon les domaines, niveaux et langues indiqués. Sunrise peut vous aider à préparer les questions et pièces de candidature à vérifier auprès de chaque université.":
      "按学科、学习阶段和授课语言浏览卢旺达院校。Sunrise 可协助您准备问题和申请材料，并向各校核实。",
    Domaine: "学科领域",
    Niveau: "学习阶段",
    Tous: "全部",
    Licence: "本科",
    Master: "硕士",
    Doctorat: "博士",
    "établissement(s)": "所院校",
    Publique: "公立",
    Privée: "私立",
    "Visiter le site officiel": "访问官方网站",
    "Être accompagné pour candidater →": "获取申请协助 →",
    "Facultés et domaines d’études": "学院与学习领域",
    "Photo source": "照片来源",
    "Les domaines affichés résument l’offre officielle; les filières exactes, niveaux disponibles, langue d’enseignement, admissions et frais peuvent varier selon le programme.":
      "所列领域为官方课程概览；具体课程、层级、授课语言、录取和费用可能因项目而异。",
    "Établissements et programmes indicatifs : confirmez les détails sur le site officiel de chaque université.":
      "院校和课程仅供参考，请在各大学官方网站核实详情。",
    "Arts et sciences sociales": "人文与社会科学",
    "Agriculture et foresterie": "农业与林业",
    "Commerce et économie": "商学与经济学",
    Éducation: "教育",
    "Médecine et santé": "医学与健康科学",
    "Sciences et technologie": "科学与技术",
    "Génie électrique et informatique": "电气与计算机工程",
    "Technologies de l’information": "信息技术",
    "Intelligence artificielle": "人工智能",
    "Leadership entrepreneurial": "创业领导力",
    "Génie logiciel": "软件工程",
    "Commerce international": "国际商务",
    "Santé mondiale": "全球健康",
    "Sciences infirmières": "护理学",
    "Santé publique": "公共卫生",
    "Sciences infirmières et santé": "护理与健康科学",
    "Hôtellerie et tourisme": "酒店与旅游",
    "Informatique et médias": "计算与媒体研究",
    "Économie et commerce": "经济与商学",
    "Sciences sociales": "社会科学",
    Management: "管理学",
    Communication: "传播学",
    "Compétences professionnelles": "职业技能",
    "Sciences et technologies de l’information": "信息科学与技术",
    "Économie et gestion": "经济与管理",
    "Ingénierie et technologie": "工程与技术",
    "Droit et administration publique": "法律与公共行政",
    "Sciences de la santé": "健康科学",
    "Gestion et économie": "商业管理与经济学",
    Informatique: "计算机与信息技术",
    "Programmes de troisième cycle": "研究生项目",
    "Informatique et sciences de l’information": "计算与信息科学",
    "Sciences économiques et gestion": "经济与管理科学",
    "Études environnementales": "环境研究",
  },
  ar: {
    Services: "الخدمات",
    "Niveaux proposés": "المراحل الدراسية",
    "Les photos proviennent des sites officiels des établissements ou de leurs partenaires institutionnels.":
      "الصور من المواقع الرسمية للمؤسسات أو شركائها المؤسسيين.",
    Anglais: "الإنجليزية",
    Français: "الفرنسية",
    "Anglais / Français": "الإنجليزية / الفرنسية",
    Résidence: "الإقامة الطبية",
    Diplôme: "دبلوم",
    "Diplôme professionnel": "دبلوم مهني",
    Certificat: "شهادة",
    Universités: "الجامعات",
    Logement: "السكن",
    "Services & packs": "الخدمات والباقات",
    Découverte: "اكتشف رواندا",
    Connexion: "تسجيل الدخول",
    Commencer: "ابدأ",
    Administration: "الإدارة",
    "Mon espace": "حسابي",
    Plateforme: "المنصة",
    Contact: "اتصل بنا",
    "Nous écrire": "راسلنا",
    "Espace membre": "مساحة الأعضاء",
    Inscription: "إنشاء حساب",
    "Mode sombre": "الوضع الداكن",
    "Mode clair": "الوضع الفاتح",
    Langue: "اللغة",
    Orientation: "إرشاد دراسي",
    "Trouvez l'université qui vous correspond.": "اعثر على الجامعة المناسبة لك.",
    "Explorez des établissements au Rwanda selon les domaines, niveaux et langues indiqués. Sunrise peut vous aider à préparer les questions et pièces de candidature à vérifier auprès de chaque université.":
      "تصفح الجامعات في رواندا حسب التخصص والمستوى ولغة التدريس. تساعدك Sunrise في إعداد الأسئلة ووثائق التقديم للتحقق منها مع كل جامعة.",
    Domaine: "مجال الدراسة",
    Niveau: "المستوى الدراسي",
    Tous: "الكل",
    Licence: "بكالوريوس",
    Master: "ماجستير",
    Doctorat: "دكتوراه",
    "établissement(s)": "مؤسسة",
    Publique: "حكومية",
    Privée: "خاصة",
    "Visiter le site officiel": "زيارة الموقع الرسمي",
    "Être accompagné pour candidater →": "احصل على مساعدة للتقديم →",
    "Facultés et domaines d’études": "الكليات ومجالات الدراسة",
    "Photo source": "مصدر الصورة",
    "Les domaines affichés résument l’offre officielle; les filières exactes, niveaux disponibles, langue d’enseignement, admissions et frais peuvent varier selon le programme.":
      "المجالات المعروضة تلخص البرامج الرسمية؛ وقد تختلف التخصصات والمستويات ولغة التدريس والقبول والرسوم حسب البرنامج.",
    "Établissements et programmes indicatifs : confirmez les détails sur le site officiel de chaque université.":
      "المؤسسات والبرامج المذكورة إرشادية؛ يرجى تأكيد التفاصيل عبر الموقع الرسمي لكل جامعة.",
    "Arts et sciences sociales": "الآداب والعلوم الاجتماعية",
    "Agriculture et foresterie": "الزراعة والغابات",
    "Commerce et économie": "الأعمال والاقتصاد",
    Éducation: "التربية",
    "Médecine et santé": "الطب والعلوم الصحية",
    "Sciences et technologie": "العلوم والتكنولوجيا",
    "Génie électrique et informatique": "الهندسة الكهربائية وهندسة الحاسوب",
    "Technologies de l’information": "تقنية المعلومات",
    "Intelligence artificielle": "الذكاء الاصطناعي",
    "Leadership entrepreneurial": "القيادة وريادة الأعمال",
    "Génie logiciel": "هندسة البرمجيات",
    "Commerce international": "التجارة الدولية",
    "Santé mondiale": "الصحة العالمية",
    "Sciences infirmières": "التمريض",
    "Santé publique": "الصحة العامة",
    "Sciences infirmières et santé": "التمريض والعلوم الصحية",
    "Hôtellerie et tourisme": "الضيافة والسياحة",
    "Informatique et médias": "الحوسبة والدراسات الإعلامية",
    "Économie et commerce": "الاقتصاد والأعمال",
    "Sciences sociales": "العلوم الاجتماعية",
    Management: "الإدارة",
    Communication: "الاتصال",
    "Compétences professionnelles": "المهارات المهنية",
    "Sciences et technologies de l’information": "علوم وتقنية المعلومات",
    "Économie et gestion": "الاقتصاد والإدارة",
    "Ingénierie et technologie": "الهندسة والتكنولوجيا",
    "Droit et administration publique": "القانون والإدارة العامة",
    "Sciences de la santé": "العلوم الصحية",
    "Gestion et économie": "إدارة الأعمال والاقتصاد",
    Informatique: "الحوسبة وتقنية المعلومات",
    "Programmes de troisième cycle": "برامج الدراسات العليا",
    "Informatique et sciences de l’information": "الحوسبة وعلوم المعلومات",
    "Sciences économiques et gestion": "العلوم الاقتصادية والإدارة",
    "Études environnementales": "الدراسات البيئية",
  },
};

const pageTranslations: Record<Exclude<Language, "fr">, Record<string, string>> = {
  en: {
    "Découverte & communauté": "Explore & connect",
    "Découvrez le Rwanda, à votre rythme.": "Discover Rwanda at your own pace.",
    "Des idées de visites et d’activités pour explorer Kigali, les parcs nationaux et les rives du lac Kivu. Les tarifs, disponibilités et permis sont à confirmer avant chaque départ.":
      "Ideas for visits and activities in Kigali, the national parks and along Lake Kivu. Check prices, availability and permits before each trip.",
    "Un accompagnement, de la préparation à l’installation.":
      "Support from preparation through settling in.",
    "Choisissez le niveau d'accompagnement qui vous convient. Paiement par carte, mobile money ou virement, en plusieurs étapes.":
      "Choose the level of support that fits your plans, from preparation to settling in.",
    "Parlez-nous de votre projet.": "Tell us about your plans.",
    "Présentez votre projet d’études ou de séjour. Nous vous aiderons à identifier les prochaines étapes et le pack adapté.":
      "Tell us about your study or travel plans. We can help outline next steps and a suitable service plan.",
    "Préparez votre recherche de logement à Kigali.": "Get ready to find housing in Kigali.",
    "Découvrez des exemples de types de logements et de quartiers. Les annonces affichées sont des exemples de démonstration : disponibilité, prix et vérification sont à confirmer avant toute réservation.":
      "Explore examples of housing types and neighbourhoods. Listings shown are demonstrations; confirm availability, prices and checks before booking.",
    "Le guichet unique des étudiants internationaux à Kigali : de l'admission à l'installation, puis la découverte du Rwanda.":
      "A guide for international students in Kigali, from university applications and settling in to discovering Rwanda.",
  },
  sw: {
    "Découverte & communauté": "Ugunduzi na jumuiya",
    "Découvrez le Rwanda, à votre rythme.": "Gundua Rwanda kwa mwendo wako.",
    "Des idées de visites et d’activités pour explorer Kigali, les parcs nationaux et les rives du lac Kivu. Les tarifs, disponibilités et permis sont à confirmer avant chaque départ.":
      "Mawazo ya kutembelea Kigali, hifadhi za taifa na mwambao wa Ziwa Kivu. Thibitisha bei, nafasi na vibali kabla ya safari.",
    "Un accompagnement, de la préparation à l’installation.":
      "Msaada kuanzia maandalizi hadi kuanza maisha mapya.",
    "Choisissez le niveau d'accompagnement qui vous convient. Paiement par carte, mobile money ou virement, en plusieurs étapes.":
      "Chagua kiwango cha msaada kinachofaa mipango yako, kuanzia maandalizi hadi makazi.",
    "Parlez-nous de votre projet.": "Tuambie kuhusu mipango yako.",
    "Présentez votre projet d’études ou de séjour. Nous vous aiderons à identifier les prochaines étapes et le pack adapté.":
      "Eleza mipango yako ya masomo au kukaa. Tutakusaidia kupanga hatua zinazofuata na kifurushi kinachofaa.",
    "Préparez votre recherche de logement à Kigali.": "Jitayarishe kutafuta makazi Kigali.",
    "Découvrez des exemples de types de logements et de quartiers. Les annonces affichées sont des exemples de démonstration : disponibilité, prix et vérification sont à confirmer avant toute réservation.":
      "Tazama mifano ya aina za makazi na vitongoji. Orodha ni ya majaribio; thibitisha upatikanaji, bei na uhakiki kabla ya kuweka nafasi.",
    "Le guichet unique des étudiants internationaux à Kigali : de l'admission à l'installation, puis la découverte du Rwanda.":
      "Msaada kwa wanafunzi wa kimataifa Kigali: kuanzia udahili na makazi hadi kugundua Rwanda.",
  },
  zh: {
    "Découverte & communauté": "探索与交流",
    "Découvrez le Rwanda, à votre rythme.": "按照自己的节奏探索卢旺达。",
    "Des idées de visites et d’activités pour explorer Kigali, les parcs nationaux et les rives du lac Kivu. Les tarifs, disponibilités et permis sont à confirmer avant chaque départ.":
      "了解基加利、国家公园和基伍湖沿岸的游览与活动。每次出行前请确认价格、名额和许可证。",
    "Un accompagnement, de la préparation à l’installation.":
      "从行前准备到安顿生活，全程提供支持。",
    "Choisissez le niveau d'accompagnement qui vous convient. Paiement par carte, mobile money ou virement, en plusieurs étapes.":
      "选择适合您计划的支持服务，从准备到安顿。",
    "Parlez-nous de votre projet.": "告诉我们您的计划。",
    "Présentez votre projet d’études ou de séjour. Nous vous aiderons à identifier les prochaines étapes et le pack adapté.":
      "介绍您的留学或居留计划，我们将协助您规划后续步骤并选择合适的服务。",
    "Préparez votre recherche de logement à Kigali.": "开始准备在基加利寻找住宿。",
    "Découvrez des exemples de types de logements et de quartiers. Les annonces affichées sont des exemples de démonstration : disponibilité, prix et vérification sont à confirmer avant toute réservation.":
      "查看住宿类型和社区示例。所示信息为演示内容，预订前请核实空房、价格和检查情况。",
    "Le guichet unique des étudiants internationaux à Kigali : de l'admission à l'installation, puis la découverte du Rwanda.":
      "为在基加利的国际学生提供从申请、安顿到探索卢旺达的支持。",
  },
  ar: {
    "Découverte & communauté": "استكشف وتواصل",
    "Découvrez le Rwanda, à votre rythme.": "اكتشف رواندا بالوتيرة التي تناسبك.",
    "Des idées de visites et d’activités pour explorer Kigali, les parcs nationaux et les rives du lac Kivu. Les tarifs, disponibilités et permis sont à confirmer avant chaque départ.":
      "أفكار لزيارة كيغالي والمتنزهات الوطنية وسواحل بحيرة كيفو. يرجى تأكيد الأسعار والتوافر والتصاريح قبل كل رحلة.",
    "Un accompagnement, de la préparation à l’installation.": "دعم من التحضير حتى الاستقرار.",
    "Choisissez le niveau d'accompagnement qui vous convient. Paiement par carte, mobile money ou virement, en plusieurs étapes.":
      "اختر مستوى الدعم المناسب لخططك، من التحضير حتى الاستقرار.",
    "Parlez-nous de votre projet.": "أخبرنا عن خططك.",
    "Présentez votre projet d’études ou de séjour. Nous vous aiderons à identifier les prochaines étapes et le pack adapté.":
      "اشرح خطتك للدراسة أو الإقامة، وسنساعدك على تحديد الخطوات التالية والباقة المناسبة.",
    "Préparez votre recherche de logement à Kigali.": "استعد للبحث عن سكن في كيغالي.",
    "Découvrez des exemples de types de logements et de quartiers. Les annonces affichées sont des exemples de démonstration : disponibilité, prix et vérification sont à confirmer avant toute réservation.":
      "تعرّف على أمثلة لأنواع السكن والأحياء. الإعلانات المعروضة تجريبية؛ يرجى التأكد من التوفر والأسعار والتحقق قبل الحجز.",
    "Le guichet unique des étudiants internationaux à Kigali : de l'admission à l'installation, puis la découverte du Rwanda.":
      "منصة لمساعدة الطلاب الدوليين في كيغالي، من القبول والاستقرار إلى اكتشاف رواندا.",
  },
};

const servicePageText: Record<Exclude<Language, "fr">, Record<string, string>> = {
  en: {
    "Comparez nos packs pour choisir l’accompagnement adapté à votre projet : orientation, préparation administrative, logement et installation pratique à Kigali.":
      "Compare our service plans to find support for your goals, from study guidance and paperwork to housing and settling in Kigali.",
  },
  sw: {
    "Comparez nos packs pour choisir l’accompagnement adapté à votre projet : orientation, préparation administrative, logement et installation pratique à Kigali.":
      "Linganisha vifurushi vyetu ili kupata msaada unaofaa: mwongozo wa masomo, nyaraka, makazi na kuanza maisha Kigali.",
  },
  zh: {
    "Comparez nos packs pour choisir l’accompagnement adapté à votre projet : orientation, préparation administrative, logement et installation pratique à Kigali.":
      "比较我们的服务计划，选择适合您的支持：择校指导、材料准备、住宿和在基加利安顿生活。",
  },
  ar: {
    "Comparez nos packs pour choisir l’accompagnement adapté à votre projet : orientation, préparation administrative, logement et installation pratique à Kigali.":
      "قارن باقاتنا لاختيار الدعم المناسب لخطتك: الإرشاد الدراسي، إعداد الوثائق، السكن والاستقرار في كيغالي.",
  },
};

const aboutTranslations: Record<Exclude<Language, "fr">, Record<string, string>> = {
  en: {
    "À propos": "About us",
    "Faciliter la préparation d’un projet d’études au Rwanda.":
      "Making it easier to prepare for studying in Rwanda.",
    "Sunrise Ltd accompagne les étudiants internationaux qui préparent leur arrivée à Kigali : orientation, préparation administrative, installation et découverte du pays.":
      "Sunrise Ltd supports international students preparing to come to Kigali with study guidance, administrative preparation, settling-in support and ways to discover the country.",
    "Notre mission": "Our mission",
    "Transformer un parcours complexe en étapes plus simples à préparer.":
      "Turn a complex journey into steps that are easier to prepare.",
    "Sunrise aide les étudiants internationaux à mieux organiser leur projet d’études et leur installation au Rwanda. La plateforme rassemble des informations d’orientation et des outils de suivi de dossier au même endroit.":
      "Sunrise helps international students organize their study plans and move to Rwanda. The platform brings study guidance and case-tracking tools together.",
    "Nous apportons un accompagnement pratique selon le pack choisi. Les admissions, visas, permis et autres décisions officielles restent du ressort des universités et des autorités compétentes.":
      "We provide practical support based on the selected service plan. Universities and relevant authorities make all official decisions about admissions, visas and permits.",
    "Les difficultés auxquelles nous répondons": "Challenges we help address",
    "Préparer son arrivée implique plusieurs décisions et démarches.":
      "Preparing to move involves many decisions and steps.",
    "Des informations difficiles à réunir": "Information spread across many sources",
    "Les futurs étudiants doivent souvent consulter plusieurs sources pour comparer les établissements, comprendre les démarches et préparer leur arrivée.":
      "Students often need to consult multiple sources to compare schools, understand procedures and plan their arrival.",
    "Des démarches qui manquent de clarté": "Procedures that are hard to follow",
    "Sans étapes organisées, il est facile d’oublier une pièce, une échéance ou une formalité liée au dossier.":
      "Without clear steps, it can be easy to miss a document, deadline or case requirement.",
    "Une installation à préparer à distance": "Planning a move from abroad",
    "Le logement, le transport à l’arrivée et les besoins pratiques demandent une préparation adaptée à la ville, au budget et au calendrier de chacun.":
      "Housing, arrival transport and practical needs require planning around each person's city, budget and schedule.",
    "Nos objectifs": "Our objectives",
    "Rassembler les repères utiles sur les études, les démarches et l’installation au Rwanda.":
      "Bring together useful guidance on studying, procedures and settling in Rwanda.",
    "Aider chaque personne à décrire son projet, ses besoins et son plan de voyage.":
      "Help each person describe their plans, needs and travel itinerary.",
    "Organiser les étapes du dossier selon le pack choisi et faciliter le suivi avec l’équipe.":
      "Organize case steps around the selected service plan and make progress easier to follow with the team.",
    "Présenter clairement les informations demandées, leur usage et les autorisations nécessaires.":
      "Clearly explain what information is requested, how it is used and which permissions are needed.",
    "Notre accompagnement": "How we support you",
    "Un parcours organisé selon votre projet et le pack choisi.":
      "A process organized around your plans and selected service plan.",
    "Présentez votre projet": "Tell us about your plans",
    "Créez votre compte et indiquez votre identité, votre motif de venue, votre plan de voyage et vos besoins.":
      "Create an account and share your identity details, reason for coming, travel itinerary and needs.",
    "Choisissez votre accompagnement": "Choose your support",
    "Comparez les packs et précisez les services dont vous avez besoin.":
      "Compare service plans and tell us which services you need.",
    "Suivez votre dossier": "Follow your case",
    "Retrouvez les étapes, transmettez les éléments demandés et consultez le suivi après la validation du paiement.":
      "Review the steps, provide requested information and follow progress after payment is confirmed.",
    "Vous préparez un projet au Rwanda ?": "Planning a move to Rwanda?",
    "Parlez-nous de votre situation et des services dont vous avez besoin.":
      "Tell us about your situation and the support you need.",
    "Nous contacter": "Contact us",
  },
  sw: {
    "À propos": "Kuhusu sisi",
    "Faciliter la préparation d’un projet d’études au Rwanda.":
      "Kurahisisha maandalizi ya masomo nchini Rwanda.",
    "Sunrise Ltd accompagne les étudiants internationaux qui préparent leur arrivée à Kigali : orientation, préparation administrative, installation et découverte du pays.":
      "Sunrise Ltd husaidia wanafunzi wa kimataifa wanaojiandaa kuja Kigali kwa mwongozo wa masomo, maandalizi ya nyaraka, makazi na kugundua nchi.",
    "Notre mission": "Dhamira yetu",
    "Transformer un parcours complexe en étapes plus simples à préparer.":
      "Kugeuza safari ngumu kuwa hatua rahisi kujiandaa.",
    "Sunrise aide les étudiants internationaux à mieux organiser leur projet d’études et leur installation au Rwanda. La plateforme rassemble des informations d’orientation et des outils de suivi de dossier au même endroit.":
      "Sunrise husaidia wanafunzi wa kimataifa kupanga masomo na kuhamia Rwanda. Jukwaa linakusanya mwongozo wa masomo na zana za kufuatilia faili.",
    "Nous apportons un accompagnement pratique selon le pack choisi. Les admissions, visas, permis et autres décisions officielles restent du ressort des universités et des autorités compétentes.":
      "Tunatoa msaada wa vitendo kulingana na kifurushi kilichochaguliwa. Vyuo na mamlaka husika ndizo hufanya maamuzi rasmi kuhusu udahili, visa na vibali.",
    "Les difficultés auxquelles nous répondons": "Changamoto tunazosaidia kutatua",
    "Préparer son arrivée implique plusieurs décisions et démarches.":
      "Kujiandaa kuwasili kunahusisha maamuzi na hatua nyingi.",
    "Des informations difficiles à réunir": "Taarifa zimetawanyika kwenye vyanzo vingi",
    "Les futurs étudiants doivent souvent consulter plusieurs sources pour comparer les établissements, comprendre les démarches et préparer leur arrivée.":
      "Wanafunzi mara nyingi hutafuta vyanzo vingi kulinganisha vyuo, kuelewa taratibu na kupanga kuwasili.",
    "Des démarches qui manquent de clarté": "Taratibu zisizo wazi",
    "Sans étapes organisées, il est facile d’oublier une pièce, une échéance ou une formalité liée au dossier.":
      "Bila hatua zilizo wazi, ni rahisi kusahau nyaraka, tarehe ya mwisho au sharti la faili.",
    "Une installation à préparer à distance": "Kupanga makazi ukiwa mbali",
    "Le logement, le transport à l’arrivée et les besoins pratiques demandent une préparation adaptée à la ville, au budget et au calendrier de chacun.":
      "Makazi, usafiri wa kuwasili na mahitaji ya kila siku yanahitaji mpango unaolingana na mji, bajeti na ratiba ya mtu.",
    "Nos objectifs": "Malengo yetu",
    "Rassembler les repères utiles sur les études, les démarches et l’installation au Rwanda.":
      "Kukusanya mwongozo muhimu kuhusu masomo, taratibu na makazi nchini Rwanda.",
    "Aider chaque personne à décrire son projet, ses besoins et son plan de voyage.":
      "Kumsaidia kila mtu kueleza mipango, mahitaji na ratiba ya safari.",
    "Organiser les étapes du dossier selon le pack choisi et faciliter le suivi avec l’équipe.":
      "Kupanga hatua za faili kulingana na kifurushi na kurahisisha ufuatiliaji na timu.",
    "Présenter clairement les informations demandées, leur usage et les autorisations nécessaires.":
      "Kueleza wazi taarifa zinazoombwa, matumizi yake na ruhusa zinazohitajika.",
    "Notre accompagnement": "Msaada wetu",
    "Un parcours organisé selon votre projet et le pack choisi.":
      "Mchakato uliopangwa kulingana na mipango na kifurushi chako.",
    "Présentez votre projet": "Eleza mipango yako",
    "Créez votre compte et indiquez votre identité, votre motif de venue, votre plan de voyage et vos besoins.":
      "Fungua akaunti na ueleze utambulisho wako, sababu ya kuja, ratiba ya safari na mahitaji yako.",
    "Choisissez votre accompagnement": "Chagua msaada wako",
    "Comparez les packs et précisez les services dont vous avez besoin.":
      "Linganisha vifurushi na eleza huduma unazohitaji.",
    "Suivez votre dossier": "Fuatilia faili lako",
    "Retrouvez les étapes, transmettez les éléments demandés et consultez le suivi après la validation du paiement.":
      "Angalia hatua, tuma taarifa zinazoombwa na fuatilia maendeleo baada ya malipo kuthibitishwa.",
    "Vous préparez un projet au Rwanda ?": "Unapanga kuja Rwanda?",
    "Parlez-nous de votre situation et des services dont vous avez besoin.":
      "Tuambie hali yako na huduma unazohitaji.",
    "Nous contacter": "Wasiliana nasi",
  },
  zh: {
    "À propos": "关于我们",
    "Faciliter la préparation d’un projet d’études au Rwanda.": "让赴卢旺达留学的准备更简单。",
    "Sunrise Ltd accompagne les étudiants internationaux qui préparent leur arrivée à Kigali : orientation, préparation administrative, installation et découverte du pays.":
      "Sunrise Ltd 为准备前往基加利的国际学生提供择校指导、行政准备、安顿协助和当地探索信息。",
    "Notre mission": "我们的使命",
    "Transformer un parcours complexe en étapes plus simples à préparer.":
      "把复杂流程整理成更容易准备的步骤。",
    "Sunrise aide les étudiants internationaux à mieux organiser leur projet d’études et leur installation au Rwanda. La plateforme rassemble des informations d’orientation et des outils de suivi de dossier au même endroit.":
      "Sunrise 帮助国际学生规划留学和赴卢旺达生活。平台集中提供择校信息和申请进度跟踪工具。",
    "Nous apportons un accompagnement pratique selon le pack choisi. Les admissions, visas, permis et autres décisions officielles restent du ressort des universités et des autorités compétentes.":
      "我们根据所选服务计划提供实际协助。录取、签证、许可等官方决定由大学和相关部门作出。",
    "Les difficultés auxquelles nous répondons": "我们帮助应对的难题",
    "Préparer son arrivée implique plusieurs décisions et démarches.":
      "准备赴卢旺达需要处理多项决定和手续。",
    "Des informations difficiles à réunir": "信息来源分散",
    "Les futurs étudiants doivent souvent consulter plusieurs sources pour comparer les établissements, comprendre les démarches et préparer leur arrivée.":
      "学生往往需要查阅多个来源，比较院校、了解手续并准备出行。",
    "Des démarches qui manquent de clarté": "手续流程不够清晰",
    "Sans étapes organisées, il est facile d’oublier une pièce, une échéance ou une formalité liée au dossier.":
      "缺少清晰步骤时，容易遗漏文件、截止日期或申请要求。",
    "Une installation à préparer à distance": "远程安排落地生活",
    "Le logement, le transport à l’arrivée et les besoins pratiques demandent une préparation adaptée à la ville, au budget et au calendrier de chacun.":
      "住宿、抵达交通和日常需求都需要结合城市、预算和时间安排提前准备。",
    "Nos objectifs": "我们的目标",
    "Rassembler les repères utiles sur les études, les démarches et l’installation au Rwanda.":
      "汇集卢旺达留学、手续和安顿生活的实用信息。",
    "Aider chaque personne à décrire son projet, ses besoins et son plan de voyage.":
      "帮助每位申请者说明计划、需求和行程安排。",
    "Organiser les étapes du dossier selon le pack choisi et faciliter le suivi avec l’équipe.":
      "根据所选服务计划整理申请步骤，并方便与团队跟进。",
    "Présenter clairement les informations demandées, leur usage et les autorisations nécessaires.":
      "清楚说明所需信息、使用方式和必要授权。",
    "Notre accompagnement": "我们提供的支持",
    "Un parcours organisé selon votre projet et le pack choisi.":
      "根据您的计划和所选服务安排办理流程。",
    "Présentez votre projet": "介绍您的计划",
    "Créez votre compte et indiquez votre identité, votre motif de venue, votre plan de voyage et vos besoins.":
      "创建账户并填写身份信息、来访目的、行程计划和需求。",
    "Choisissez votre accompagnement": "选择所需支持",
    "Comparez les packs et précisez les services dont vous avez besoin.":
      "比较服务计划并说明需要哪些服务。",
    "Suivez votre dossier": "跟进申请",
    "Retrouvez les étapes, transmettez les éléments demandés et consultez le suivi après la validation du paiement.":
      "查看办理步骤、提交所需信息，并在付款确认后跟踪进度。",
    "Vous préparez un projet au Rwanda ?": "您正在准备赴卢旺达吗？",
    "Parlez-nous de votre situation et des services dont vous avez besoin.":
      "告诉我们您的情况和需要的服务。",
    "Nous contacter": "联系我们",
  },
  ar: {
    "À propos": "من نحن",
    "Faciliter la préparation d’un projet d’études au Rwanda.":
      "تسهيل الاستعداد للدراسة في رواندا.",
    "Sunrise Ltd accompagne les étudiants internationaux qui préparent leur arrivée à Kigali : orientation, préparation administrative, installation et découverte du pays.":
      "تساند Sunrise Ltd الطلاب الدوليين الذين يستعدون للقدوم إلى كيغالي عبر الإرشاد الدراسي والتحضير الإداري والاستقرار والتعرف على البلاد.",
    "Notre mission": "مهمتنا",
    "Transformer un parcours complexe en étapes plus simples à préparer.":
      "تحويل الإجراءات المعقدة إلى خطوات أسهل للتحضير.",
    "Sunrise aide les étudiants internationaux à mieux organiser leur projet d’études et leur installation au Rwanda. La plateforme rassemble des informations d’orientation et des outils de suivi de dossier au même endroit.":
      "تساعد Sunrise الطلاب الدوليين على تنظيم خطط الدراسة والاستقرار في رواندا، وتجمع إرشادات الدراسة وأدوات متابعة الملف في مكان واحد.",
    "Nous apportons un accompagnement pratique selon le pack choisi. Les admissions, visas, permis et autres décisions officielles restent du ressort des universités et des autorités compétentes.":
      "نقدم مساعدة عملية حسب الباقة المختارة. وتبقى قرارات القبول والتأشيرات والتصاريح للجامعات والسلطات المختصة.",
    "Les difficultés auxquelles nous répondons": "التحديات التي نساعد على تجاوزها",
    "Préparer son arrivée implique plusieurs décisions et démarches.":
      "يتطلب الاستعداد للوصول قرارات وإجراءات متعددة.",
    "Des informations difficiles à réunir": "المعلومات موزعة على مصادر كثيرة",
    "Les futurs étudiants doivent souvent consulter plusieurs sources pour comparer les établissements, comprendre les démarches et préparer leur arrivée.":
      "غالباً ما يحتاج الطلاب إلى مراجعة مصادر متعددة لمقارنة المؤسسات وفهم الإجراءات والاستعداد للوصول.",
    "Des démarches qui manquent de clarté": "إجراءات غير واضحة",
    "Sans étapes organisées, il est facile d’oublier une pièce, une échéance ou une formalité liée au dossier.":
      "من دون خطوات منظمة، قد يسهل نسيان مستند أو موعد نهائي أو متطلب للملف.",
    "Une installation à préparer à distance": "الاستعداد للاستقرار عن بُعد",
    "Le logement, le transport à l’arrivée et les besoins pratiques demandent une préparation adaptée à la ville, au budget et au calendrier de chacun.":
      "يتطلب السكن والنقل عند الوصول والاحتياجات اليومية تخطيطاً يناسب المدينة والميزانية والجدول الزمني لكل شخص.",
    "Nos objectifs": "أهدافنا",
    "Rassembler les repères utiles sur les études, les démarches et l’installation au Rwanda.":
      "جمع المعلومات المفيدة عن الدراسة والإجراءات والاستقرار في رواندا.",
    "Aider chaque personne à décrire son projet, ses besoins et son plan de voyage.":
      "مساعدة كل شخص على توضيح خطته واحتياجاته ومسار سفره.",
    "Organiser les étapes du dossier selon le pack choisi et faciliter le suivi avec l’équipe.":
      "تنظيم خطوات الملف وفق الباقة المختارة وتسهيل متابعته مع الفريق.",
    "Présenter clairement les informations demandées, leur usage et les autorisations nécessaires.":
      "توضيح المعلومات المطلوبة وكيفية استخدامها والموافقات اللازمة.",
    "Notre accompagnement": "كيف نساندك",
    "Un parcours organisé selon votre projet et le pack choisi.":
      "مسار منظم حسب خطتك والباقة التي تختارها.",
    "Présentez votre projet": "اعرض خطتك",
    "Créez votre compte et indiquez votre identité, votre motif de venue, votre plan de voyage et vos besoins.":
      "أنشئ حساباً وأدخل بيانات هويتك وسبب القدوم وخطة السفر واحتياجاتك.",
    "Choisissez votre accompagnement": "اختر نوع المساندة",
    "Comparez les packs et précisez les services dont vous avez besoin.":
      "قارن الباقات وحدد الخدمات التي تحتاج إليها.",
    "Suivez votre dossier": "تابع ملفك",
    "Retrouvez les étapes, transmettez les éléments demandés et consultez le suivi après la validation du paiement.":
      "راجع الخطوات وأرسل المعلومات المطلوبة وتابع التقدم بعد تأكيد الدفع.",
    "Vous préparez un projet au Rwanda ?": "هل تخطط للدراسة في رواندا؟",
    "Parlez-nous de votre situation et des services dont vous avez besoin.":
      "أخبرنا عن وضعك والخدمات التي تحتاج إليها.",
    "Nous contacter": "اتصل بنا",
  },
};

export function PreferenceProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("fr");
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const storedLanguage = localStorage.getItem("sunrise-language") as Language | null;
    const storedTheme = localStorage.getItem("sunrise-theme");
    if (storedLanguage && ["fr", "en", "sw", "zh", "ar"].includes(storedLanguage))
      setLanguage(storedLanguage);
    if (storedTheme) setDark(storedTheme === "dark");
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("sunrise-language", language);
    localStorage.setItem("sunrise-theme", dark ? "dark" : "light");
  }, [language, dark]);
  const value: Preferences = {
    language,
    setLanguage,
    dark,
    setDark,
    t: (text) =>
      language === "fr"
        ? text
        : (aboutTranslations[language][text] ??
          servicePageText[language][text] ??
          pageTranslations[language][text] ??
          translations[language][text] ??
          text),
  };
  return <context.Provider value={value}>{children}</context.Provider>;
}

export function usePreferences() {
  const value = useContext(context);
  if (!value) throw new Error("usePreferences must be used inside PreferenceProvider");
  return value;
}
