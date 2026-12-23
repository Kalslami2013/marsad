// Every source Marsad reads. kind: "" independent outlet, "official" state agency, "gov" ministry or international body (its own statements), "party" side in a conflict.
// A page without a feed is given as [address, pattern] with the named groups u (link), t (title), d (date), s (summary).
const words = "(Yemen OR Houthi OR Iran OR Saudi OR Hormuz OR \"Red Sea\" OR Gulf OR Israel)";
const gn = (q, en) => "https://news.google.com/rss/search?q=" + encodeURIComponent(q) + (en ? "&hl=en-US&gl=US&ceid=US:en" : "&hl=ar&gl=SA&ceid=SA:ar");
const EEAS = /card-title">\s*<a\s+href=["']?(?<u>[^\s>"']+)[^>]*>(?<t>[\s\S]*?)<\/a>(?:(?!card-title)[\s\S])*?<\/i>\s*(?<d>\d\d\.\d\d\.\d{4})/g;
export const SOURCES = [
  { n: "الجزيرة نت", u: ["https://www.aljazeera.net/aljazeerarss/a7c186be-1baa-4bd4-9d80-a84db769f779/73d0e1b4-532f-45ef-b135-bfdff8b8cab9"] },
  { n: "الشرق الأوسط", u: ["https://aawsat.com/feed"] },
  { n: "سكاي نيوز عربية", u: ["https://www.skynewsarabia.com/rss"] },
  { n: "الشرق للأخبار", u: ["https://asharq.com/rss.xml", "https://www.asharqbusiness.com/rss.xml"] },
  { n: "العربي الجديد", u: ["https://www.alaraby.co.uk/rss"] },
  { n: "إندبندنت عربية", u: ["https://www.independentarabia.com/rss.xml"] },
  { n: "بي بي سي عربي", u: ["https://feeds.bbci.co.uk/arabic/rss.xml", "https://feeds.bbci.co.uk/arabic/middleeast/rss.xml"] },
  { n: "فرانس 24", u: ["https://www.france24.com/ar/rss", "https://www.france24.com/ar/" + encodeURIComponent("الشرق-الأوسط") + "/rss"] },
  { n: "دويتشه فيله", u: ["https://rss.dw.com/rdf/rss-ar-all"] },
  { n: "الأناضول", u: ["https://www.aa.com.tr/ar/rss/default?cat=guncel"] },
  { n: "الحرة", u: ["https://www.alhurra.com/rss"] },
  { n: "سي إن إن بالعربية", u: ["https://arabic.cnn.com/api/v1/rss/rss.xml", "https://arabic.cnn.com/api/v1/rss/middle-east/rss.xml"] },
  { n: "نيويورك تايمز", en: 1, u: ["https://rss.nytimes.com/services/xml/rss/nyt/MiddleEast.xml", "https://rss.nytimes.com/services/xml/rss/nyt/World.xml"] },
  { n: "واشنطن بوست", en: 1, u: ["https://feeds.washingtonpost.com/rss/world"] },
  { n: "سي إن إن", en: 1, u: ["https://edition.cnn.com/sitemap/news.xml"] },
  { n: "أكسيوس", en: 1, u: ["https://api.axios.com/feed/"] },
  { n: "الغارديان", en: 1, u: ["https://www.theguardian.com/world/middleeast/rss", "https://www.theguardian.com/world/yemen/rss"] },
  { n: "المونيتور", en: 1, u: ["https://www.al-monitor.com/rss"] },
  { n: "الأخبار اللبنانية", u: ["https://www.al-akhbar.com/sitemap-news.xml"] },
  { n: "سبأ (عدن)", kind: "official", u: ["https://www.sabanew.net/rss.php?lang=ar"] },
  { n: "وام", kind: "official", u: ["https://www.wam.ae/ar/sitemap/news.xml"] },
  { n: "أخبار الأمم المتحدة", kind: "official", u: ["https://news.un.org/feed/subscribe/ar/news/region/middle-east/feed/rss.xml"] },
  { n: "ReliefWeb", kind: "official", en: 1, u: ["https://reliefweb.int/updates/rss.xml?primary_country=255"], file: "ye", topic: "h" },
  { n: "إرنا", kind: "party", u: ["https://ar.irna.ir/rss"] },
  // These sites do not offer a feed we can read; their headlines come from the public Google News index.
  { n: "رويترز", g: 1, en: 1, u: [gn("site:reuters.com " + words + " when:1d", 1)] },
  { n: "أسوشيتد برس", g: 1, en: 1, u: [gn("site:apnews.com " + words + " when:1d", 1)] },
  { n: "العربية", g: 1, u: [gn("site:alarabiya.net (اليمن OR الحوثي OR إيران OR السعودية OR هرمز OR غزة OR لبنان) when:1d")] },
  { n: "المصدر أونلاين", g: 1, u: [gn("site:almasdaronline.com when:1d")] },
  { n: "واس", kind: "official", g: 1, u: [gn("site:spa.gov.sa (سياسي OR وزير OR اليمن OR اقتصادي OR تدين OR الخارجية) when:1d")] },
  { n: "سبأ (صنعاء)", kind: "party", g: 1, u: [gn("site:saba.ye when:1d")] },
  { n: "العمانية", kind: "official", g: 1, u: [gn("site:omannews.gov.om when:1d")] },
  { n: "سنتكوم", kind: "party", g: 1, en: 1, u: [gn("site:centcom.mil when:3d", 1)] },
  { n: "بلاغات بحرية", g: 1, en: 1, u: [gn("UKMTO incident when:1d", 1)], wire: 1 },
  // Ministries of foreign affairs and international bodies.
  { n: "الاتحاد الأوروبي", kind: "gov", u: ["https://www.consilium.europa.eu/en/rss/pressreleases.ashx", ["https://www.eeas.europa.eu/delegations/yemen_ar", EEAS], ["https://www.eeas.europa.eu/filter-page/press-material_en", EEAS]] },
  { n: "المبعوث الأممي إلى اليمن", kind: "gov", file: "ye", topic: "s", u: [["https://osesgy.unmissions.org/ar", /<time datetime="(?<d>[^"]+)"(?:(?!<time )[\s\S])*?<h\d[^>]*>\s*<a href="(?<u>[^"]+)"[^>]*>(?<t>[\s\S]*?)<\/a>/g]] },
  { n: "الأمم المتحدة", kind: "gov", u: ["https://press.un.org/en/rss.xml", "https://news.un.org/feed/subscribe/ar/news/topic/peace-and-security/feed/rss.xml"] },
  { n: "الخارجية الأمريكية", kind: "gov", u: ["https://www.state.gov/rss-feed/near-east/feed/", "https://www.state.gov/rss-feed/press-releases/feed/"] },
  { n: "البيت الأبيض", kind: "gov", u: ["https://www.whitehouse.gov/news/feed/"] },
  { n: "الخزانة الأمريكية", kind: "gov", topic: "e", u: [["https://home.treasury.gov/news/press-releases", /<time datetime=["']?(?<d>[^\s"'>]+)(?:(?!<time )[\s\S])*?<a href=["']?(?<u>[^\s"'>]+)[^>]*>(?<t>[\s\S]*?)<\/a>/g]] },
  { n: "البنتاغون", kind: "party", u: ["https://www.war.gov/DesktopModules/ArticleCS/RSS.ashx?ContentType=9&Site=945&max=10"] },
  { n: "الخارجية البريطانية", kind: "gov", u: ["https://www.gov.uk/search/news-and-communications.atom?organisations[]=foreign-commonwealth-development-office"] },
  { n: "الخارجية الروسية", kind: "gov", u: ["https://mid.ru/ar/rss.php", "https://mid.ru/en/rss.php"] },
  { n: "الخارجية الصينية", kind: "gov", u: [["https://www.mfa.gov.cn/eng/xw/fyrbt/", /<a href="(?<u>\.\/fyrbt\/\d[^"]+)"[^>]*>(?<t>[^<]*)<\/a>\s*<div>(?<d>[^<]+)</g], ["https://www.mfa.gov.cn/ara/", /<li><a href="(?<u>[^"]+)"[^>]*>(?<t>[^<]*)<\/a>(?:&nbsp;|\s)*\((?<d>\d{4}-\d\d-\d\d)\)/g]] },
  { n: "الخارجية اليابانية", kind: "gov", u: [["https://www.mofa.go.jp/press/release/index.html", /<li>\s*<a href="(?<u>\/press\/release\/[^"]+)"[^>]*>(?<t>[\s\S]*?)<\/a>/g, /list-title">([A-Z][a-z]+ \d+)</g]] },
  { n: "الخارجية التركية", kind: "gov", u: ["https://www.mfa.gov.tr/ar.rss.mfa?123448d1-3117-42aa-8ddd-01adb5653889", "https://www.mfa.gov.tr/ar.rss.mfa?dcabec54-44b3-4aaa-a725-70d0caa8a0ae"] },
  { n: "الخارجية الإماراتية", kind: "gov", u: [["https://www.mofa.gov.ae/ar-ae/mediahub/news", /<a class="flex" href="(?<u>[^"]+)" title="(?<t>[^"]+)"[\s\S]*?font-normal">[^\d<]*(?<d>\d+\/\d+\/\d{4})<[\s\S]*?class="description">(?<s>[\s\S]*?)<\/p>/g]] },
  { n: "الخارجية القطرية", kind: "gov", u: [["https://mofa.gov.qa/", /news-list-title">\s*<a href="(?<u>[^"]+)"[^>]*>(?<t>[\s\S]*?)<\/a>[\s\S]*?news-list-date">(?<d>[^<]+)</g]] },
  { n: "الخارجية العُمانية", kind: "gov", u: ["https://www.fm.gov.om/ar/feed/"] },
  { n: "الخارجية الأردنية", kind: "gov", u: [["https://www.mfa.gov.jo/", /<span>(?<d>\d+\/\d+\/\d{4})\s*<\/span>\s*<h3>\s*<a href="(?<u>[^"]+)"[^>]*>(?<t>[\s\S]*?)<\/a>/g]] },
  { n: "الخارجية العراقية", kind: "gov", u: ["https://mofa.gov.iq/ar/feed/", "https://mofa.gov.iq/feed/"] },
  { n: "الخارجية اليمنية", kind: "gov", file: "ye", u: ["https://www.mofa-ye.org/Pages/ar/feed/", "https://www.mofa-ye.org/Pages/feed/", ["https://www.mofa-ye.org/Pages/ar/", /<a href="(?<u>https:\/\/www\.mofa-ye\.org\/Pages\/\d+\/)">\s*<img[^>]*?src="[^"]*?(?<d>20\d\d-\d\d-\d\d)[^"]*"[\s\S]*?<h2><a[^>]*>(?<t>[\s\S]*?)<\/a>/g]] },
  // No readable page of their own; asked together so that the index is not queried too often.
  { n: "الخارجية المصرية ومجلس التعاون", kind: "gov", g: 1, by: { "mfa.gov.eg": "الخارجية المصرية", "gcc-sg.org": "مجلس التعاون الخليجي" }, u: [gn("(site:mfa.gov.eg OR site:gcc-sg.org) when:2d")] },
  { n: "الخارجية الألمانية والفرنسية", kind: "gov", g: 1, by: { "auswaertiges-amt.de": "الخارجية الألمانية", "diplomatie.gouv.fr": "الخارجية الفرنسية" }, u: [gn("(site:auswaertiges-amt.de OR site:diplomatie.gouv.fr) (Yemen OR Iran OR Houthi OR Hormuz OR Gulf OR Israel OR Gaza OR Lebanon OR Syria) when:3d", 1)] },
  // KUNA, Petra and the Lebanese NNA are left out on purpose: the index dates their old pages (2017 to 2023) as if they were new. The same goes for the ministries of Pakistan and India.
  { n: "وكالات المنطقة", kind: "official", g: 1, by: { "qna.org.qa": "قنا", "bna.bh": "بنا", "sana.sy": "سانا" }, u: [gn("(site:qna.org.qa OR site:bna.bh OR site:sana.sy) (الخارجية OR تدين OR بيان) when:1d")] },
];
const ent = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", laquo: "«", raquo: "»", hellip: "…", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”" };
const dec = s => s.replace(/&#x([\da-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&(\w+);/g, (m, e) => ent[e] ?? m);
const clean = s => dec(dec((s || "").replace(/<!\[CDATA\[|\]\]>/g, ""))).replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " ").replace(/[\u200b-\u200f\u202a-\u202e\ufeff]/g, "").replace(/\s+/g, " ").trim();
// Names Google gives for outlets that repeat the British maritime notices; anything else is skipped.
const VIA = { "Reuters": "رويترز", "AP News": "أسوشيتد برس", "Anadolu Ajansı": "الأناضول", "Al Jazeera": "الجزيرة الإنجليزية", "Al-Monitor": "المونيتور", "CNN": "سي إن إن", "BBC": "بي بي سي", "Iran International": "إيران إنترناشونال", "Middle East Monitor": "ميدل إيست مونيتور", "Middle East Eye": "ميدل إيست آي", "The National": "ذا ناشيونال", "The Maritime Executive": "ماريتايم إكزكيوتيف", "gCaptain": "جي كابتن", "Bloomberg.com": "بلومبرغ", "Bloomberg": "بلومبرغ", "Arab News": "عرب نيوز", "Lloyd's List": "لويدز ليست", "Splash247": "سبلاش 247", "USNI News": "معهد البحرية الأمريكية" };
const MON = "january february march april may june july august september october november december".split(" "), MAR = "يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر".split(" ");
// A page that prints only the day: today's item is stamped with the time it was first seen, an older one with midday.
export function when(d, now = Date.now()) {
  d = clean(d); let y, m, a, x;
  if (/T\d\d:\d\d/.test(d)) return { at: Date.parse(d) };
  if (x = d.match(/(\d{4})-(\d\d)-(\d\d)/)) [, y, m, a] = x.map(Number);
  else if (x = d.match(/(\d{1,2})[./-](\d{1,2})[./-](\d{4})/)) [, a, m, y] = x.map(Number);
  else if (x = d.match(/(\p{L}+) (\d{1,2})(?:, ?(\d{4}))?/u)) { m = MON.indexOf(x[1].toLowerCase()) + 1 || MAR.indexOf(x[1]) + 1; a = +x[2]; y = +x[3] || new Date(now).getUTCFullYear() - (m == 12 && new Date(now).getUTCMonth() == 0 ? 1 : 0); }
  if (!m) return { at: NaN };
  const at = Date.UTC(y, m - 1, a, 9), loc = now + 3 * 36e5, same = Math.floor(loc / 864e5) <= Math.floor(at / 864e5);
  return { at: at > now + 864e5 ? NaN : same ? now : at, d: 1 };
}
export function page(html, src, [base, re, days]) {
  const out = [], D = days ? [...html.matchAll(days)] : [];
  for (const m of html.matchAll(re)) {
    const g = m.groups, w = when(g.d ?? D.filter(x => x.index < m.index).at(-1)?.[1] ?? ""), t = clean(g.t);
    if (t && w.at) out.push({ n: src.n, t, s: brief(clean(g.s), t), u: new URL(dec(g.u), base).href, ...w, raw: g.d });
  }
  return out;
}
const brief = (s, t) => { if (s.length > 230) { s = s.slice(0, 230); s = s.slice(0, Math.max(s.lastIndexOf(" "), 150)) + "…"; } return s.slice(0, 40) === t.slice(0, 40) ? "" : s; };
export function parse(xml, src) {
  const out = [];
  for (const x of xml.match(/<(item|entry|url)[\s>][\s\S]*?<\/\1>/g) || []) {
    const tag = (...t) => { for (const n of t) { const m = x.match(new RegExp("<" + n + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + n + ">")); const v = m && clean(m[1]); if (v) return v; } return ""; };
    let t = tag("title", "news:title"), via = "";
    const raw = tag("pubDate", "dc:date", "published", "news:publication_date", "updated", "a10:updated", "lastmod");
    const at = Date.parse(raw);
    let url = tag("link", "loc") || dec(x.match(/<link[^>]+href=["']([^"']+)/)?.[1] || "") || tag("guid");
    if (src.g) { via = tag("source"); const i = t.lastIndexOf(" - "); if (i > 12) t = t.slice(0, i).trim(); t = t.replace(/\s*[|\-–]\s*(Reuters|رويترز.*|المصدر أونلاين|العربية.*)$/i, ""); }
    if (src.wire && !(via = VIA[via])) continue;
    if (/^واس$/.test(src.n)) t = t.replace(/^(سياسي|اقتصادي|عام|اجتماعي)\s*\/\s*/, "");
    if (!t || !at || !/^https?:\/\//.test(url)) continue;
    if (src.n == "الخارجية التركية") t = t.replace(/^الرقم\s*:?\s*\d+\s*[،,][^،,]*20\d\d\s*[،,]?\s*/, "");
    let n = src.wire ? via || src.n : src.n;
    if (src.by) { const h = x.match(/<source[^>]+url="([^"]+)/)?.[1] || "", k = Object.keys(src.by).find(k => new RegExp("^https?://(www\\.)?" + k.replace(/\./g, "\\.") + "/?$").test(h)); if (!k) continue; n = src.by[k]; }
    const s = src.g ? "" : brief(tag("description", "summary"), t);
    out.push({ n, t, s, u: url, at, raw });
  }
  return out;
}
export async function pull(src) {
  const got = await Promise.all(src.u.map(async e => {
    const p = Array.isArray(e) ? e : null, u = p ? p[0] : e;
    try {
      const r = await fetch(u, { headers: { "user-agent": "Mozilla/5.0 (compatible; NewsMonitor/1.0)", accept: "application/rss+xml, application/xml, text/xml, text/html, */*", "accept-language": "ar,en;q=.8" }, signal: AbortSignal.timeout(20000) });
      if (!r.ok && process.env.WHY) console.log("WHY", src.n, r.status, u.slice(0, 90)); return r.ok ? (p ? page(await r.text(), src, p) : parse(await r.text(), src)) : null;
    } catch (e) { if (process.env.WHY) console.log("WHY", src.n, e.cause?.code || e.name, u.slice(0, 90)); return null; }
  }));
  const ok = got.some(x => x && x.length);
  return { src, ok, items: got.filter(Boolean).flat() };
}
// Few sources at a time: opening them all at once makes healthy sites time out.
export async function pool(list, fn, n = 8) { const out = []; let k = 0; await Promise.all(Array.from({ length: n }, async () => { while (k < list.length) { const i = k++; out[i] = await fn(list[i]); } })); return out; }
