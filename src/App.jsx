import React from 'react';

const posts = [
  {
    title: '晨跑的城市光影',
    date: '2026-05-22',
    summary: '记录一次清晨跑步中看到的街道、日出和生活细节。',
  },
  {
    title: '周末咖啡店随笔',
    date: '2026-05-18',
    summary: '写下在咖啡店中遇到的朋友、书籍与思考。',
  },
  {
    title: '一次短途旅行的片段',
    date: '2026-05-10',
    summary: '用几张照片和文字记录旅途中最动人的瞬间。',
  },
];

const works = [
  {
    name: '个人摄影集',
    description: '整理生活中的旅途、城市与人文瞬间。',
  },
  {
    name: '手账设计作品',
    description: '记录每个月的主题和心得，用纸笔表达生活。',
  },
  {
    name: '小故事连载',
    description: '每周发布一个生活碎片故事，保留最真切的心情。',
  },
];

function SectionTitle({ children }) {
  return <h2 className="section-title">{children}</h2>;
}

function App() {
  return (
    <div className="page-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">小王的博客</p>
          <h1>记录生活的点滴</h1>
          <p className="hero-text">一个简单且清新的博客，用文字和作品留住每一个生活瞬间。</p>
        </div>
        <nav className="hero-nav">
          <a href="#blog">博客列表</a>
          <a href="#works">作品展示</a>
        </nav>
      </header>

      <main>
        <section id="blog" className="section-card">
          <SectionTitle>博客列表</SectionTitle>
          <div className="card-grid">
            {posts.map((post) => (
              <article key={post.title} className="card-item">
                <div className="card-header">
                  <span>{post.date}</span>
                </div>
                <h3>{post.title}</h3>
                <p>{post.summary}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="works" className="section-card">
          <SectionTitle>作品展示</SectionTitle>
          <div className="card-grid">
            {works.map((work) => (
              <article key={work.name} className="card-item">
                <h3>{work.name}</h3>
                <p>{work.description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>当前是“独属于小王的空间”，你可以继续添加新博客与作品。</p>
      </footer>
    </div>
  );
}

export default App;
