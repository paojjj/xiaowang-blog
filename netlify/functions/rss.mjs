// 私人 RSS 阅读接口：密码校验 + 服务端抓取订阅
// 密码在 Netlify 后台环境变量 RSS_PASSWORD 中设置，不写进代码
const FEEDS = [
  { name: '联合早报·中港台即时', category: '国际新闻', url: 'https://plink.anyfeeder.com/zaobao/realtime/china' },
  { name: '澎湃新闻·精选', category: '国内新闻', url: 'https://rsshub.ktachibana.party/thepaper/featured' },
  { name: '36氪·快讯', category: '科技财经', url: 'https://rsshub.ktachibana.party/36kr/newsflashes' },
  { name: 'Readhub·热门话题', category: '科技财经', url: 'https://rsshub.ktachibana.party/readhub/hot' },
  { name: '微博·热搜', category: '国内热点', url: 'https://rsshub.ktachibana.party/weibo/search/hot' },
  { name: '老周横眉', category: '油管', url: 'https://rssyes.com/yt-rss/UCFDMMIHbtRdrVhHlGXVzApA.xml' },
  { name: 'Mei Time', category: '油管', url: 'https://rssyes.com/yt-rss/UCnaBc_rvFuhu9eviG2mjryQ.xml' },
  { name: '曹操说', category: '油管', url: 'https://rssyes.com/yt-rss/UCEHllJN5YYp6R-jB-6rbnQw.xml' },
  { name: '零度解说', category: '油管', url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCvijahEyGtvMpmMHBu4FS2w' },
  { name: '老梁', category: '油管', url: 'https://rssyes.com/yt-rss/UCr_F4Y9iboUKlg_ZPm4jkVQ.xml' },
  { name: '超級歪 SuperY', category: '油管', url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCAM7yIYvZGYLJR6z6RqLlNw' },
  { name: '老周横眉·X', category: '推特', url: 'https://rsshub.ktachibana.party/twitter/user/laozhouhengmei' },
  { name: '立党 @lidangzzz', category: '推特', url: 'https://rsshub.ktachibana.party/twitter/user/lidangzzz' },
  { name: 'OōEli.eth @ooeli_eth', category: '推特', url: 'https://rsshub.ktachibana.party/twitter/user/ooeli_eth' },
  { name: '李老师不是你老师', category: '推特', url: 'https://rsshub.ktachibana.party/twitter/user/whyyoutouzhele' },
  { name: 'CNN', category: '推特', url: 'https://rsshub.ktachibana.party/twitter/user/CNN' },
  { name: 'Reuters', category: '推特', url: 'https://rsshub.ktachibana.party/twitter/user/Reuters' },
];

function decode(s = '') {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .trim();
}

function pick(block, tags) {
  for (const t of tags) {
    const m = block.match(new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`, 'i'));
    if (m) return decode(m[1]);
  }
  return '';
}

function pickLink(block) {
  const atom = block.match(/<link[^>]*href="([^"]+)"/i);
  if (atom) return atom[1];
  return pick(block, ['link']);
}

function parseFeed(xml, feed) {
  const items = [];
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) || [];
  for (const b of blocks.slice(0, 15)) {
    const title = pick(b, ['title']);
    if (!title) continue;
    const dateStr = pick(b, ['pubDate', 'published', 'updated', 'dc:date']);
    const ts = dateStr ? Date.parse(dateStr) : NaN;
    items.push({
      title,
      link: pickLink(b),
      summary: pick(b, ['description', 'summary', 'content']).slice(0, 220),
      date: Number.isNaN(ts) ? null : new Date(ts).toISOString(),
      source: feed.name,
      category: feed.category,
    });
  }
  return items;
}

export default async () => {

  const results = await Promise.allSettled(
    FEEDS.map(async (feed) => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 12000);
      try {
        const res = await fetch(feed.url, {
          signal: ctrl.signal,
          headers: { 'user-agent': 'Mozilla/5.0 (compatible; XiaowangBlogRSS/1.0)' },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return parseFeed(await res.text(), feed);
      } finally {
        clearTimeout(timer);
      }
    }),
  );

  const items = [];
  const failed = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled' && r.value.length) items.push(...r.value);
    else failed.push(FEEDS[i].name);
  });
  items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  return Response.json(
    { items: items.slice(0, 200), failed, fetchedAt: new Date().toISOString() },
    { headers: { 'cache-control': 'public, max-age=300' } },
  );
};
