'use client';

import { useEffect, useState } from 'react';

const faqs = [
  ['What Is a URL Shortener?', 'A URL shortener turns a long web address into a shorter link that redirects visitors to the original page.'],
  ['How Does a URL Shortener Work?', 'The service creates a short link and connects it to the destination URL. When someone opens the short link, they are redirected to the original page.'],
  ['What Are the Benefits of Using a Short URL?', 'Short links are easier to share in messages, social media posts, emails, and printed materials.'],
  ['What Is a Custom URL Shortener?', 'A custom URL shortener can use a branded domain or a custom alias, depending on what the service supports.'],
  ['How Do I Shorten a URL for Free?', 'Paste a valid URL into the input field above and select Shorten Link. This demo uses your connected TinyURL backend.'],
  ['How Do I Know Your Service Is Reliable and Scalable?', 'This is an educational TinyURL-inspired project connected to its own deployed backend. It is not affiliated with the official TinyURL platform.'],
  ['Can I Use a Domain I Already Own?', 'Branded domains require a domain and a shortening service that supports custom-domain configuration.'],
];

export default function Home() {
  const [activeTab, setActiveTab] = useState('shorten');
  const [longUrl, setLongUrl] = useState('');
  const [qrUrl, setQrUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [recent, setRecent] = useState([]);
  const [status, setStatus] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(-1);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try { setRecent(JSON.parse(sessionStorage.getItem('tinyurl-recent') || '[]')); } catch {}
  }, []);

  function validUrl(value) {
    try { const parsed = new URL(value); return ['http:', 'https:'].includes(parsed.protocol); }
    catch { return false; }
  }

  async function shorten(value) {
    if (!validUrl(value.trim())) {
      setError(true); setStatus('Please enter a valid URL beginning with https:// or http://.'); return;
    }
    setLoading(true); setError(false); setStatus('Creating your short link…'); setShortUrl('');
    try {
      const response = await fetch('https://tinyurl-server-production-c1e62402.up.railway.app/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ longUrl: value.trim() }),
      });
      const data = await response.json();
      const result = typeof data.shortURL === 'string' ? data.shortURL.trim() : '';
      if (!response.ok || data.ok !== true || !validUrl(result)) {
        throw new Error(data.err?.message || 'The backend could not create your short link. Please try again.');
      }
      setShortUrl(result); setStatus('Your short link is ready!');
      const next = [{ original: value.trim(), short: result }, ...recent.filter(item => item.short !== result)].slice(0, 8);
      setRecent(next); sessionStorage.setItem('tinyurl-recent', JSON.stringify(next));
    } catch (e) { setError(true); setStatus(e.message || 'Something went wrong. Please try again.'); }
    finally { setLoading(false); }
  }

  async function copy(value) {
    try { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    catch { setStatus('Copy is unavailable in this browser. Select and copy the link instead.'); setError(true); }
  }

  const qrSource = (value) => `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=12&data=${encodeURIComponent(value)}`;

  async function downloadQr(value) {
    try {
      const response = await fetch(qrSource(value));
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = objectUrl; a.download = 'my-qr-code.png'; a.click(); URL.revokeObjectURL(objectUrl);
    } catch { window.open(qrSource(value), '_blank', 'noopener,noreferrer'); }
  }

  async function share(value) {
    if (navigator.share) { try { await navigator.share({ title: 'My shortened link', url: value }); } catch {} }
    else copy(value);
  }

  return (
    <>
      <header className="navbar">
        <a className="brand" href="#home" aria-label="TinyURL home">TINYURL</a>
        <nav className={`main-nav ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
          <a onClick={() => setMenuOpen(false)} href="#plans">Plans</a><a onClick={() => setMenuOpen(false)} href="#features">Features</a><a onClick={() => setMenuOpen(false)} href="#domains">Domains</a><a onClick={() => setMenuOpen(false)} href="#resources">Resources</a>
        </nav>
        <div className="nav-actions"><a href="#login">Log In</a><a className="signup" href="#signup">Sign Up</a></div>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation" aria-expanded={menuOpen}>☰</button>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">THE ORIGINAL LINK SHORTENER</p>
            <h1>URL Shortener, Branded Short Links &amp; Analytics</h1>
            <p>Welcome to the original link shortener — simplifying the Internet through the power of the URL since 2002.</p>
            <p>You can use branded domains for fully custom links, track link analytics, and enjoy other powerful features with our paid plans.</p>
            <div className="hero-actions"><a className="button button-light" href="#plans">View Plans</a><a className="button button-teal" href="#signup">Create Free Account</a></div>
          </div>

          <div className="shortener-card">
            <div className="tabs">
              <button className={`tab ${activeTab === 'shorten' ? 'active' : ''}`} onClick={() => { setActiveTab('shorten'); setStatus(''); }}>↗ &nbsp; Shorten a Link</button>
              <button className={`tab ${activeTab === 'qr' ? 'active' : ''}`} onClick={() => { setActiveTab('qr'); setStatus(''); }}>▦ &nbsp; Generate QR Code</button>
            </div>
            {activeTab === 'shorten' ? (
              <form className="shorten-form" onSubmit={(e) => { e.preventDefault(); shorten(longUrl); }}>
                <label htmlFor="longUrl">➤ &nbsp; Long URL <span className="required">*</span></label>
                <input id="longUrl" type="url" placeholder="Paste long URL here" value={longUrl} onChange={e => setLongUrl(e.target.value)} required />
                <div className="form-row">
                  <div className="field"><label htmlFor="domain"><svg className="globe-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>Domain</label><div className="domain-select"><select id="domain" defaultValue="railway" aria-label="Short link domain">
                    <option value="railway">tinyurl.com</option>
                  </select><span className="domain-slash">/</span></div></div>
                  <div className="field"><label htmlFor="alias">✎ &nbsp; Alias (optional)</label><input id="alias" type="text" placeholder="Add alias here" disabled /><small>Custom aliases are not supported by the current backend.</small></div>
                </div>
                <button className="submit-button" type="submit" disabled={loading}>{loading ? 'Shortening…' : 'Shorten Link'}</button>
                <p className="terms">By clicking Shorten Link, you agree to use this educational demo responsibly. Do not shorten harmful or deceptive URLs.</p>
                {status && <p className={`status ${error ? 'error' : ''}`} role="status">{status}</p>}
                {shortUrl && <div className="result"><strong>Your short link is ready</strong><div className="result-line"><a href={shortUrl} target="_blank" rel="noreferrer">{shortUrl}</a><button type="button" onClick={() => copy(shortUrl)}>{copied ? 'Copied!' : 'Copy'}</button></div><div className="result-actions"><button type="button" onClick={() => window.open(shortUrl, '_blank', 'noopener,noreferrer')}>Visit</button><button type="button" onClick={() => share(shortUrl)}>Share</button><button type="button" onClick={() => { setActiveTab('qr'); setQrUrl(shortUrl); }}>Make QR</button></div></div>}
              </form>
            ) : (
              <div className="qr-panel">
                <h3>Generate a QR Code</h3><p>Enter a destination URL to create a QR code for it.</p>
                <label htmlFor="qrUrl">Destination URL</label><input id="qrUrl" type="url" placeholder="https://example.com" value={qrUrl} onChange={e => setQrUrl(e.target.value)} />
                {validUrl(qrUrl) && <div className="qr-preview"><img src={qrSource(qrUrl)} alt="QR code for your URL" /><button className="submit-button" onClick={() => downloadQr(qrUrl)}>Download QR Code</button></div>}
                {!validUrl(qrUrl) && <p className="qr-hint">Your QR code will appear here after you enter a valid URL.</p>}
              </div>
            )}
          </div>
        </section>

        <section className="recent-section"><h2>Your Recent Links:</h2><div className="recent-box">{recent.length === 0 ? <p className="empty-state">Your shortened links will appear here during this browser session.</p> : recent.map(item => <div className="recent-item" key={item.short}><div><a href={item.short} target="_blank" rel="noreferrer">{item.short}</a><p>{item.original}</p></div><button onClick={() => copy(item.short)}>Copy</button></div>)}</div></section>

        <section className="plans-section section-light" id="plans"><div className="section-heading"><h2>TinyURL Plans Include:</h2><p>Tools to make your links easier to share, manage, and measure.</p></div><div className="four-grid">
          <article className="plan-item"><div className="illustration analytics-art"><span className="metric">↑ 346<small>Total Human Clicks</small></span><span className="donut"/><span className="bars">▂ ▅ ▃ ▆ ▄ ▇</span></div><h3>Detailed Link Analytics</h3><p>Stay on top of your links&apos; performance and get insights into the clicks you earn and people you reach.</p></article>
          <article className="plan-item"><div className="illustration domain-art"><span className="bubble">www.</span><span className="person">●</span></div><h3>Fully Branded Domains</h3><p>Customize your links with branded domains — say goodbye to default link shortening!</p></article>
          <article className="plan-item"><div className="illustration links-art"><span>↗ &nbsp; ━━━━━</span><span>↗ &nbsp; ━━━━━</span><span>↗ &nbsp; ━━━━━</span></div><h3>Bulk Short URLs</h3><p>Scale your communications with an API, and create thousands of unique short links quickly.</p></article>
          <article className="plan-item"><div className="illustration manage-art"><span>✎ Edit</span><span>✓ &nbsp; ━━━━━</span><span>✓ &nbsp; ━━━━━</span><span>✓ &nbsp; ━━━━━</span></div><h3>Link Management</h3><p>Take full control of your links: search, edit, and manage thousands at a time from a convenient dashboard.</p></article>
        </div></section>

        <section className="split-section" id="features"><div className="split-image tablet-image" role="img" aria-label="Abstract tablet and analytics illustration"><div className="tablet">▥<br/><span>LINK ANALYTICS</span><div className="chart">▂ ▅ ▃ ▇ ▄</div></div></div><div className="split-copy teal-panel"><h2>Link Shortening Done Quick and Easy</h2><p>Our URL shortener is designed to make long links easier to share wherever you need them.</p><p>Shorten links for social media, blogs, SMS, emails, ads, and almost anything both off- and online.</p><p>Wave goodbye to long, clunky links and give your audience a cleaner experience.</p><div className="hero-actions"><a className="button button-light" href="#plans">View Plans</a><a className="button button-navy" href="#resources">Contact Sales</a></div></div></section>

        <section className="branding-section section-light" id="domains"><div className="section-heading"><h2>Your One-Stop Solution for Branding and Managing Links</h2><p>We offer a comprehensive suite of features to help users brand and manage links conveniently.</p><a className="button button-teal" href="#plans">View Plans</a></div><div className="feature-layout">
          <article className="feature-note note-left-top"><h3>Unlimited Tracked Clicks</h3><p>Track link engagement and understand how people interact with your links.</p></article><article className="feature-note note-left-bottom"><h3>Detailed Link Analytics</h3><p>Get actionable insights into your social media, emails, ads, and other platforms.</p></article><div className="rocket-illustration" aria-hidden="true"><div className="rocket">➤</div><div className="rocket-trail"/><div className="laptop">TINYURL<br/><small>LINK DASHBOARD</small></div></div><article className="feature-note note-right-top"><h3>Fully Custom Links</h3><p>Create short links that put your brand front and center with a custom domain.</p></article><article className="feature-note note-right-bottom"><h3>Bulk Short URLs</h3><p>Shorten several links in a single go using a platform or API.</p></article>
        </div></section>

        <section className="stats-section"><div className="stats-copy"><h2>Transforming the Digital Landscape Since ’02</h2><p>TinyURL has created billions of short links for marketers, influencers, small business owners, and large businesses.</p><div className="stat"><strong>Billions</strong><span>of redirects per month</span></div><div className="stat"><strong>24 years</strong><span>of shortening URLs</span></div><div className="stat"><strong>33B+</strong><span>TinyURLs created (illustrative)</span></div></div><div className="stats-art" role="img" aria-label="Abstract business analytics illustration"><div className="people"><span>▥</span><span>▥</span><span>▥</span></div><div className="growth-bars"><i/><i/><i/><i/><i/></div></div></section>

        <section className="faq-section" id="resources"><h2>Frequently<br/>Asked Questions</h2><div className="faq-list">{faqs.map(([question, answer], index) => <div className={`faq-item ${openFaq === index ? 'active' : ''}`} key={question}><button className="faq-question" onClick={() => setOpenFaq(openFaq === index ? -1 : index)} aria-expanded={openFaq === index}>{question}<span>{openFaq === index ? '⌃' : '⌄'}</span></button>{openFaq === index && <p>{answer}</p>}</div>)}</div></section>

        <section className="cta-section" id="signup"><h2>Ready for Shorter, Smarter Links?</h2><p>Transform a long link into a short one using this simple demo.</p><div className="hero-actions"><a className="button button-light" href="#plans">View Plans</a><a className="button button-teal" href="#home">Shorten a Link</a></div></section>
      </main>

      <footer className="footer"><div className="footer-column"><h3>Features</h3><a href="#features">Link Editor</a><a href="#features">Link Management</a><a href="#domains">Branded Links</a><a href="#features">Short URL Tracking</a><a href="#home">QR Code Generator</a><a href="#home">Short URL API</a></div><div className="footer-column"><h3>Resources</h3><a href="#resources">Blog</a><a href="#resources">For Developers</a><a href="#resources">Our Proven Process</a><a href="#resources">About Us</a></div><div className="footer-column"><h3>Contact Us</h3><a href="#resources">Help Desk</a><a href="#resources">Contact Sales</a><a href="#resources">Contact Support</a><a href="#resources">Report Abuse</a></div><div className="footer-column"><h3>Legal</h3><a href="#resources">Terms of Service</a><a href="#resources">Privacy Policy</a><a href="#resources">Cookie Policy</a><a href="#resources">Accessibility Statement</a></div><div className="footer-brand"><div className="socials">f　◎　in　𝕏</div><span className="brand">TINYURL</span><p>© 2026 TinyURL Clone Project<br/>Educational demo. Not affiliated with TinyURL.</p></div></footer>
    </>
  );
}
