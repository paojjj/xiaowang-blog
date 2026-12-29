import React, { useEffect, useMemo, useState } from 'react';

const posts = [
  {
    title: '晨跑的城市光影',
    date: '2026-05-22',
    tag: '生活',
    summary: '记录一次清晨跑步中看到的街道、日出和生活细节。',
    body: [
      '清晨五点半，城市还没有完全醒来。街道上只有洒水车留下的水痕，和早点摊升起的第一缕热气。',
      '跑过江边的时候，太阳正好从桥的另一头升起来，把整条江面染成金色。那一刻突然觉得，早起不是自律，是赚到了。',
      '城市的光影每天都在变，只是大多数时候我们都在赶路，忘了抬头看一眼。',
    ],
  },
  {
    title: '周末咖啡店随笔',
    date: '2026-05-18',
    tag: '随笔',
    summary: '写下在咖啡店中遇到的朋友、书籍与思考。',
    body: [
      '周末的咖啡店总是坐满了人。有人在写方案，有人在读小说，角落里一对老夫妻分吃一块蛋糕。',
      '我翻着一本旧书，忽然想起很多年前的自己。那时候觉得生活会一直忙下去，现在才发现，慢下来才是本事。',
      '一杯咖啡的时间，足够把一周的疲惫放下。',
    ],
  },
  {
    title: '一次短途旅行的片段',
    date: '2026-05-10',
    tag: '旅行',
    summary: '用几张照片和文字记录旅途中最动人的瞬间。',
    body: [
      '没有做太多攻略，背上包就出发了。火车窗外的田野一格一格往后退，像在翻一本画册。',
      '小镇的夜晚很安静，只有河水和虫鸣。旅行的意义大概就是这样：换个地方，看看别人怎么生活。',
      '回来之后把照片整理好，每一张都是一段故事。',
    ],
  },
];

const works = [
  { name: '个人摄影集', icon: '📷', description: '整理生活中的旅途、城市与人文瞬间。' },
  { name: '手账设计作品', icon: '📒', description: '记录每个月的主题和心得，用纸笔表达生活。' },
  { name: '小故事连载', icon: '✍️', description: '每周发布一个生活碎片故事，保留最真切的心情。' },
];


function RssPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [cat, setCat] = useState('全部');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const res = await fetch('/.netlify/functions/rss');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || '加载失败');
      setData(json);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const cats = data ? ['全部', ...new Set(data.items.map((i) => i.category))] : [];
  const shown = data ? data.items.filter((i) => cat === '全部' || i.category === cat) : [];
  return (
    <section className="section">
      <div className="section-head">
        <h2>我的 RSS 订阅</h2>
        <button className="tag" onClick={load} disabled={loading}>
          {loading ? '刷新中…' : '刷新'}
        </button>
      </div>
      {error && <p className="rss-error">{error}</p>}
      {!data && !error && <p className="empty">正在抓取订阅…</p>}
      {data && (
        <>
          <div className="tags">
            {cats.map((c) => (
              <button key={c} className={c === cat ? 'tag active' : 'tag'} onClick={() => setCat(c)}>{c}</button>
            ))}
          </div>
          {data.failed.length > 0 && <p className="empty">这次没抓到的源：{data.failed.join('、')}</p>}
          <div className="rss-list">
            {shown.map((item, i) => (
              <article key={i} className="rss-item">
                <div className="card-meta">
                  <span className="chip">{item.source}</span>
                  <time>{item.date ? new Date(item.date).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}</time>
                </div>
                <h3><a href={item.link} target="_blank" rel="noreferrer">{item.title}</a></h3>
                {item.summary && <p>{item.summary}</p>}
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('全部');
  const [open, setOpen] = useState(null);
  const [page, setPage] = useState(() => (location.hash === '#rss' ? 'rss' : 'home'));

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const tags = ['全部', ...new Set(posts.map((p) => p.tag))];
  const shown = useMemo(
    () =>
      posts.filter(
        (p) =>
          (tag === '全部' || p.tag === tag) &&
          (p.title + p.summary).includes(query.trim()),
      ),
    [query, tag],
  );

  return (
    <div className="page-shell">
      <header className="topbar">
        <a className="logo" href="#" onClick={() => setPage('home')}>小王的博客</a>
        <nav>
          <a href="#blog">文章</a>
          <a href="#works">作品</a>
          <a href="#about">关于</a>
          <a href="#rss" onClick={() => setPage('rss')}>RSS</a>
          <button className="theme-btn" onClick={() => setDark(!dark)} aria-label="切换深浅色">
            {dark ? '☀️' : '🌙'}
          </button>
        </nav>
      </header>

      {page === 'rss' ? <RssPage /> : (<>
      <section className="hero">
        <p className="eyebrow">XIAOWANG'S BLOG</p>
        <h1>记录生活的点滴</h1>
        <p className="hero-text">一个简单且清新的博客，用文字和作品留住每一个生活瞬间。晨跑、咖啡、旅行，还有那些值得慢慢写下来的小事。</p>
        <div className="hero-stats">
          <span><strong>{posts.length}</strong> 篇文章</span>
          <span><strong>{works.length}</strong> 个作品</span>
          <span><strong>2026</strong> 年启程</span>
        </div>
      </section>

      <main>
        <section id="blog" className="section">
          <div className="section-head">
            <h2>博客列表</h2>
            <input
              className="search"
              placeholder="搜索文章…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="tags">
            {tags.map((t) => (
              <button key={t} className={t === tag ? 'tag active' : 'tag'} onClick={() => setTag(t)}>
                {t}
              </button>
            ))}
          </div>
          {shown.length === 0 ? (
            <p className="empty">没有找到相关文章，换个关键词试试。</p>
          ) : (
            <div className="card-grid">
              {shown.map((post) => (
                <article key={post.title} className="card-item" onClick={() => setOpen(post)}>
                  <div className="card-meta">
                    <span className="chip">{post.tag}</span>
                    <time>{post.date}</time>
                  </div>
                  <h3>{post.title}</h3>
                  <p>{post.summary}</p>
                  <span className="read-more">阅读全文 →</span>
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="works" className="section">
          <h2>作品展示</h2>
          <div className="card-grid">
            {works.map((work) => (
              <article key={work.name} className="card-item work">
                <div className="work-icon">{work.icon}</div>
                <h3>{work.name}</h3>
                <p>{work.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="about" className="section about">
          <h2>关于小王</h2>
          <p>喜欢晨跑、咖啡和短途旅行。这里是独属于小王的空间，记录生活故事与作品，慢慢写，慢慢更新。</p>
        </section>
      </main>
      </>)}

      <footer className="footer">
        <p>小王的博客 · 记录生活的点滴 · {new Date().getFullYear()}</p>
      </footer>

      {open && (
        <div className="overlay" onClick={() => setOpen(null)}>
          <article className="reader" onClick={(e) => e.stopPropagation()}>
            <button className="close" onClick={() => setOpen(null)} aria-label="关闭">✕</button>
            <div className="card-meta">
              <span className="chip">{open.tag}</span>
              <time>{open.date}</time>
            </div>
            <h2>{open.title}</h2>
            {open.body.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </article>
        </div>
      )}
    </div>
  );
}

export default App;
