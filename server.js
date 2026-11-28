import express from 'express';
import multer from 'multer';
import sharp from 'sharp';
import * as cheerio from 'cheerio';
import JSZip from 'jszip';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';

const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/brand-visuals', express.static(path.join(__dirname, 'brand-visuals')));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

// ---------------------------------------------------------------------------
// Document & Log Registry (Early Bird Times Assistant Pack)
// ---------------------------------------------------------------------------
const DOC_FILES = [
  { id: 'social-posts-handoff', label: 'Rulebook (Handoff)', rel: 'article-log/social-posts-handoff.md', group: 'Rulebooks' },
  { id: 'scheduled-routines-handoff', label: 'Scheduled Routines', rel: 'article-log/scheduled-routines-handoff.md', group: 'Rulebooks' },
  { id: 'restore-prompt', label: 'Restore Prompt', rel: 'RESTORE-PROMPT.txt', group: 'Rulebooks' },
  { id: 'facebook-story-skill', label: 'FB Story Graphic Spec', rel: 'skills/facebook-story-graphic/SKILL.md', group: 'Rulebooks' },
  { id: 'article-log', label: 'Article Log', rel: 'article-log/article-log.md', group: 'Logs' },
  { id: 'all-articles-inventory', label: 'All Articles Inventory', rel: 'article-log/all-articles-inventory.md', group: 'Logs' },
  { id: 'feelgood-log', label: 'Feel-good Log', rel: 'article-log/feelgood-log.md', group: 'Logs' },
  { id: 'heartland-queue', label: 'Heartland S20 Queue', rel: 'article-log/heartland-s20-idea-queue.md', group: 'Idea Queues' },
  { id: 'ncis-queue', label: 'NCIS Queue', rel: 'article-log/ncis-idea-queue.md', group: 'Idea Queues' },
  { id: 'yellowstone-queue', label: 'Yellowstone Queue', rel: 'article-log/yellowstone-idea-queue.md', group: 'Idea Queues' },
  { id: 'readme', label: 'README', rel: 'README.txt', group: 'Docs' },
  { id: 'tools-readme', label: 'Tools README', rel: 'TOOLS-README.txt', group: 'Docs' },
];

function parseMarkdownTableRows(md) {
  const lines = md.split(/\r?\n/);
  const rows = [];
  let headers = null;
  for (const line of lines) {
    if (!line.trim().startsWith('|')) continue;
    const cells = line
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());
    if (cells.length === 0) continue;
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    if (!headers) {
      headers = cells;
      continue;
    }
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = cells[idx] ?? '';
    });
    rows.push(row);
  }
  return { headers: headers || [], rows };
}

app.get('/api/docs', async (_req, res) => {
  try {
    const list = await Promise.all(
      DOC_FILES.map(async (doc) => {
        const full = path.join(__dirname, doc.rel);
        try {
          const stat = await fs.stat(full);
          return { ...doc, size: stat.size, available: true };
        } catch {
          return { ...doc, size: 0, available: false };
        }
      })
    );
    res.json({ docs: list });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/docs/:id', async (req, res) => {
  const doc = DOC_FILES.find((d) => d.id === req.params.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });
  try {
    const content = await fs.readFile(path.join(__dirname, doc.rel), 'utf-8');
    res.json({ ...doc, content });
  } catch (err) {
    res.status(404).json({ error: `Could not read ${doc.rel}: ${err.message}` });
  }
});

app.get('/api/summary', async (_req, res) => {
  try {
    const [articleLogMd, inventoryMd, feelgoodMd, hlMd, ncisMd, ysMd] = await Promise.all([
      fs.readFile(path.join(__dirname, 'article-log/article-log.md'), 'utf-8').catch(() => ''),
      fs.readFile(path.join(__dirname, 'article-log/all-articles-inventory.md'), 'utf-8').catch(() => ''),
      fs.readFile(path.join(__dirname, 'article-log/feelgood-log.md'), 'utf-8').catch(() => ''),
      fs.readFile(path.join(__dirname, 'article-log/heartland-s20-idea-queue.md'), 'utf-8').catch(() => ''),
      fs.readFile(path.join(__dirname, 'article-log/ncis-idea-queue.md'), 'utf-8').catch(() => ''),
      fs.readFile(path.join(__dirname, 'article-log/yellowstone-idea-queue.md'), 'utf-8').catch(() => ''),
    ]);

    const articleTable = parseMarkdownTableRows(articleLogMd);
    const inventoryTable = parseMarkdownTableRows(inventoryMd);
    const feelgoodTable = parseMarkdownTableRows(feelgoodMd);
    const hlTable = parseMarkdownTableRows(hlMd);
    const ysTable = parseMarkdownTableRows(ysMd);

    res.json({
      counts: {
        articleLog: articleTable.rows.length,
        inventory: inventoryTable.rows.length,
        feelgood: feelgoodTable.rows.length,
        heartlandQueue: hlTable.rows.length,
        yellowstoneQueue: ysTable.rows.length,
      },
      recentArticles: articleTable.rows.slice(0, 12),
      recentFeelgood: feelgoodTable.rows.slice(-10).reverse(),
      queues: {
        heartland: hlMd,
        ncis: ncisMd,
        yellowstone: ysMd,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/search', async (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (!q) return res.json({ query: '', matches: [] });

  const terms = q.split(/\s+/).filter(Boolean);
  const sources = [
    { name: 'article-log.md', rel: 'article-log/article-log.md' },
    { name: 'all-articles-inventory.md', rel: 'article-log/all-articles-inventory.md' },
    { name: 'feelgood-log.md', rel: 'article-log/feelgood-log.md' },
    { name: 'heartland-s20-idea-queue.md', rel: 'article-log/heartland-s20-idea-queue.md' },
    { name: 'ncis-idea-queue.md', rel: 'article-log/ncis-idea-queue.md' },
    { name: 'yellowstone-idea-queue.md', rel: 'article-log/yellowstone-idea-queue.md' },
  ];

  const matches = [];
  for (const src of sources) {
    try {
      const content = await fs.readFile(path.join(__dirname, src.rel), 'utf-8');
      const lines = content.split(/\r?\n/);
      lines.forEach((line, idx) => {
        const lower = line.toLowerCase();
        if (terms.every((t) => lower.includes(t))) {
          matches.push({
            source: src.name,
            lineNumber: idx + 1,
            text: line.trim(),
          });
        }
      });
    } catch {
      // ignore missing file
    }
  }
  res.json({ query: q, total: matches.length, matches: matches.slice(0, 100) });
});

app.post('/api/feelgood-log', async (req, res) => {
  const date = String(req.body?.date || '').trim();
  const star = String(req.body?.star || '').trim();
  const angle = String(req.body?.angle || '').trim();
  if (!date || !star || !angle) {
    return res.status(400).json({ error: 'date, star, and angle are required.' });
  }
  const sanitizeCell = (s) => s.replace(/\|/g, '/').replace(/\r?\n/g, ' ').trim();
  const row = `| ${sanitizeCell(date)} | ${sanitizeCell(star)} | ${sanitizeCell(angle)} |`;
  try {
    const logPath = path.join(__dirname, 'article-log/feelgood-log.md');
    const current = await fs.readFile(logPath, 'utf-8');
    const updated = current.endsWith('\n') ? `${current}${row}\n` : `${current}\n${row}\n`;
    await fs.writeFile(logPath, updated, 'utf-8');
    res.json({ ok: true, row });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// Tool 1: fbcheck (migrated from tools/fbcheck.py)
// ---------------------------------------------------------------------------
const FB_UA = 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)';
const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';

function validatePublicHttpUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid URL format.');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// URLs are supported.');
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    host.endsWith('.local')
  ) {
    throw new Error('Local or private network URLs are not allowed.');
  }
  return parsed.toString();
}

async function fetchWithUaFallback(targetUrl, notes) {
  let lastStatus = null;
  let lastErr = null;
  for (const ua of [FB_UA, BROWSER_UA]) {
    try {
      const resp = await fetch(targetUrl, {
        headers: { 'User-Agent': ua },
        redirect: 'follow',
        signal: AbortSignal.timeout(20000),
      });
      if (!resp.ok) {
        lastStatus = resp.status;
        continue;
      }
      if (ua === BROWSER_UA) {
        notes.push(
          `${targetUrl} blocked the Facebook-style request (${lastStatus}) but loaded as a normal browser. Real Facebook may still get through, but check your security/firewall plugin if previews fail.`
        );
      }
      const buffer = Buffer.from(await resp.arrayBuffer());
      return {
        status: resp.status,
        finalUrl: resp.url || targetUrl,
        contentType: resp.headers.get('content-type') || '',
        buffer,
      };
    } catch (err) {
      lastErr = err;
    }
  }
  if (lastStatus !== null) {
    throw new Error(`${targetUrl} returned HTTP ${lastStatus} even as a normal browser.`);
  }
  throw new Error(`Could not fetch ${targetUrl}: ${lastErr?.message || 'Unknown network error'}`);
}

app.post('/api/fbcheck', async (req, res) => {
  try {
    const rawUrl = String(req.body?.url || '').trim();
    if (!rawUrl) {
      return res.status(400).json({ error: 'Please enter a live article URL.' });
    }
    const targetUrl = validatePublicHttpUrl(rawUrl);
    const notes = [];
    const problems = [];

    const page = await fetchWithUaFallback(targetUrl, notes);
    if (page.status !== 200) {
      problems.push(`Page returned status ${page.status}.`);
    }

    const html = page.buffer.toString('utf-8');
    const $ = cheerio.load(html);
    const tags = {};

    $('meta').each((_i, el) => {
      const k = ($(el).attr('property') || $(el).attr('name') || '').trim().toLowerCase();
      const content = $(el).attr('content');
      if (k && content !== undefined && !(k in tags)) {
        tags[k] = content;
      }
    });

    const canonical = $('link[rel="canonical"]').attr('href');
    if (canonical && !('canonical' in tags)) {
      tags.canonical = canonical;
    }
    const titleTag = $('title').first().text().trim() || null;

    const ogTitle = tags['og:title'] || null;
    const ogDesc = tags['og:description'] || null;
    const ogImg = tags['og:image'] || null;

    if (!ogTitle) {
      problems.push('No og:title (Facebook will fall back to the <title> tag).');
    } else if (ogTitle.length > 88) {
      problems.push(`og:title is ${ogTitle.length} characters; Facebook may cut it off.`);
    }

    if (!ogDesc) {
      problems.push('No og:description.');
    }

    let imageInfo = null;
    if (!ogImg) {
      problems.push('No og:image, so the post will have no picture.');
    } else {
      const imageUrl = new URL(ogImg, page.finalUrl).toString();
      try {
        const imgResp = await fetchWithUaFallback(imageUrl, notes);
        const meta = await sharp(imgResp.buffer).metadata();
        const w = meta.width || 0;
        const h = meta.height || 0;
        const fmt = (meta.format || 'UNKNOWN').toUpperCase();
        const kb = Math.floor(imgResp.buffer.length / 1024);

        imageInfo = {
          url: imageUrl,
          width: w,
          height: h,
          format: fmt,
          kb,
          status: imgResp.status,
          contentType: imgResp.contentType,
        };

        if (imgResp.status !== 200) {
          problems.push(`Image returned status ${imgResp.status}.`);
        }
        if (fmt === 'WEBP') {
          problems.push('Image is WebP. Facebook often fails to show WebP previews; use a JPEG.');
        }
        if (!['JPEG', 'PNG', 'GIF', 'WEBP'].includes(fmt)) {
          problems.push(`Unusual image format ${fmt}.`);
        }
        if (w < 600 || h < 315) {
          problems.push(
            `Image is ${w}x${h}; Facebook wants at least 600x315 (1200x630 is best) for a large preview.`
          );
        }
        if (h > 0) {
          const ratio = w / h;
          if (ratio < 1.7 || ratio > 2.1) {
            problems.push(
              `Image ratio is ${ratio.toFixed(2)}:1; Facebook crops to about 1.91:1, so edges may get cut.`
            );
          }
        }
        if (kb > 8000) {
          problems.push('Image is over 8 MB; Facebook may skip it.');
        }
        if (!imageUrl.startsWith('https://')) {
          problems.push('Image URL is not https.');
        }
        if (tags['og:image:width'] && tags['og:image:width'] !== String(w)) {
          problems.push(
            `og:image:width says ${tags['og:image:width']} but the real width is ${w}.`
          );
        }
      } catch (err) {
        problems.push(`Could not load the image: ${err.message}`);
      }
    }

    res.json({
      url: targetUrl,
      finalUrl: page.finalUrl,
      status: page.status,
      titleTag,
      og: {
        title: ogTitle,
        description: ogDesc,
        image: ogImg,
        url: tags['og:url'] || null,
        type: tags['og:type'] || null,
        imageWidth: tags['og:image:width'] || null,
        imageHeight: tags['og:image:height'] || null,
        canonical: tags.canonical || null,
      },
      image: imageInfo,
      notes,
      problems,
      allGood: problems.length === 0,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// Tool 2: feelgood_card (migrated from tools/feelgood_card.py)
// ---------------------------------------------------------------------------
const CARD_FORMATS = {
  feed: { W: 1080, H: 1350, bottom: 72, maxLines: 5, maxSize: 68, minSize: 40, side: 80 },
  square: { W: 1080, H: 1080, bottom: 56, maxLines: 5, maxSize: 60, minSize: 34, side: 80 },
  story: { W: 1080, H: 1920, bottom: 330, maxLines: 6, maxSize: 76, minSize: 44, side: 80 },
};

function smartQuotes(t) {
  let out = '';
  let dq = true;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (ch === "'") {
      const prev = i > 0 ? t[i - 1] : ' ';
      out += ' (\u201c'.includes(prev) ? '\u2018' : '\u2019';
    } else if (ch === '"') {
      out += dq ? '\u201c' : '\u201d';
      dq = !dq;
    } else {
      out += ch;
    }
  }
  return out;
}

// Character-width heuristic calibrated for Liberation Sans Narrow Bold
function estimateTextWidth(str, fontSize) {
  let units = 0;
  for (const ch of str) {
    if (ch === ' ') units += 0.23;
    else if ("ilIjtfr1.,;:'‘’|!".includes(ch)) units += 0.27;
    else if ('()-[]{}/\\'.includes(ch)) units += 0.30;
    else if ('“”"'.includes(ch)) units += 0.38;
    else if ('MWm@'.includes(ch)) units += 0.68;
    else if ('ABCDEFGHKNOPQRSTUVXYZw'.includes(ch)) units += 0.53;
    else if (ch >= '0' && ch <= '9') units += 0.46;
    else units += 0.44;
  }
  return units * fontSize;
}

function wrapGreedy(words, fontSize, maxw) {
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (estimateTextWidth(t, fontSize) <= maxw || !cur) {
      cur = t;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function wrapBalanced(words, fontSize, maxw) {
  const n = wrapGreedy(words, fontSize, maxw).length;
  let lo = 1;
  let hi = Math.floor(maxw);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const wrapped = wrapGreedy(words, fontSize, mid);
    const maxLineW = wrapped.reduce((m, l) => Math.max(m, estimateTextWidth(l, fontSize)), 0);
    if (wrapped.length <= n && maxLineW <= mid) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return wrapGreedy(words, fontSize, lo);
}

function fitText(text, maxw, maxLines, maxSize, minSize) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { size: maxSize, lines: [''] };
  for (let size = maxSize; size >= minSize; size -= 2) {
    const lines = wrapGreedy(words, size, maxw);
    if (lines.length <= maxLines) {
      return { size, lines: wrapBalanced(words, size, maxw) };
    }
  }
  return { size: minSize, lines: wrapBalanced(words, minSize, maxw) };
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function coverCropBuffer(srcBuf, sw, sh, W, H, fx, fy) {
  const s = Math.max(W / sw, H / sh);
  const nw = Math.round(sw * s);
  const nh = Math.round(sh * s);
  const x = Math.min(Math.max(Math.round(fx * nw - W / 2), 0), nw - W);
  const y = Math.min(Math.max(Math.round(fy * nh - H / 2), 0), nh - H);
  return sharp(srcBuf)
    .resize(nw, nh, { kernel: sharp.kernel.lanczos3 })
    .extract({ left: x, top: y, width: W, height: H })
    .png()
    .toBuffer();
}

async function storyFitBuffer(srcBuf, sw, sh, W, H, fx, fy) {
  const bgRaw = await coverCropBuffer(srcBuf, sw, sh, W, H, fx, fy);
  const darkenOverlay = Buffer.from(
    `<svg width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="black" fill-opacity="0.35"/></svg>`
  );
  const bg = await sharp(bgRaw)
    .blur(40)
    .composite([{ input: darkenOverlay, top: 0, left: 0 }])
    .png()
    .toBuffer();

  const ph = Math.round(H * 0.7);
  const photoRaw = await coverCropBuffer(srcBuf, sw, sh, W, ph, fx, fy);

  // Feather bottom 260px of photo into blurred background
  const fade = 260;
  const maskRows = Buffer.alloc(W * ph);
  for (let y = 0; y < ph; y++) {
    let val = 255;
    if (y >= ph - fade) {
      const i = y - (ph - fade);
      val = Math.round(255 * (1 - i / fade));
    }
    maskRows.fill(val, y * W, (y + 1) * W);
  }
  const photoWithAlpha = await sharp(photoRaw)
    .removeAlpha()
    .joinChannel(maskRows, { raw: { width: W, height: ph, channels: 1 } })
    .png()
    .toBuffer();

  return sharp(bg)
    .composite([{ input: photoWithAlpha, top: 0, left: 0 }])
    .png()
    .toBuffer();
}

function buildBottomGradientRaw(W, H, gradTop, strength = 225) {
  const buf = Buffer.alloc(W * H * 4);
  const span = Math.max(H - gradTop, 1);
  for (let y = gradTop; y < H; y++) {
    const t = (y - gradTop) / span;
    const alpha = Math.round(strength * Math.min(1, Math.pow(t, 1.4) * 1.25));
    const rowStart = y * W * 4;
    for (let x = 0; x < W; x++) {
      const idx = rowStart + x * 4;
      buf[idx] = 0;
      buf[idx + 1] = 0;
      buf[idx + 2] = 0;
      buf[idx + 3] = alpha;
    }
  }
  return buf;
}

async function renderCard(srcBuf, sw, sh, text, fmtName, credit, fx, fy, storyMode) {
  const { W, H, bottom, maxLines, maxSize, minSize, side } = CARD_FORMATS[fmtName];

  let baseBuf;
  if (fmtName === 'story') {
    let mode = storyMode;
    if (mode === 'auto') {
      mode = sw / sh > 0.75 ? 'fit' : 'cover';
    }
    baseBuf =
      mode === 'fit'
        ? await storyFitBuffer(srcBuf, sw, sh, W, H, fx, fy)
        : await coverCropBuffer(srcBuf, sw, sh, W, H, fx, fy);
  } else {
    baseBuf = await coverCropBuffer(srcBuf, sw, sh, W, H, fx, fy);
  }

  const { size, lines } = fitText(text, W - 2 * side, maxLines, maxSize, minSize);
  const lh = Math.round(size * 1.12);
  const blockH = lh * lines.length;
  const y0 = H - bottom - blockH;
  const gradTop = Math.max(0, y0 - Math.round(blockH * 0.9) - 120);

  const gradRaw = buildBottomGradientRaw(W, H, gradTop, 225);
  const gradPng = await sharp(gradRaw, { raw: { width: W, height: H, channels: 4 } })
    .png()
    .toBuffer();

  const stdDev = Math.max(3, Math.floor(size / 12));
  const textEls = lines
    .map((line, i) => {
      const baselineY = y0 + i * lh + Math.round(size * 0.85);
      return `<text x="${W / 2}" y="${baselineY}" text-anchor="middle" font-family="Liberation Sans Narrow, DejaVu Sans, sans-serif" font-weight="700" font-size="${size}" fill="#ffffff" filter="url(#txtShadow)">${escapeXml(line)}</text>`;
    })
    .join('\n');

  let creditEl = '';
  if (credit) {
    const cSize = fmtName !== 'story' ? 20 : 22;
    const cx = fmtName === 'story' ? W - 36 : W - 22;
    const cy = (fmtName === 'story' ? H - 250 : H - 34) + Math.round(cSize * 0.85);
    creditEl = `<text x="${cx}" y="${cy}" text-anchor="end" font-family="Liberation Sans Narrow, DejaVu Sans, sans-serif" font-weight="500" font-size="${cSize}" fill="rgba(255,255,255,0.67)">${escapeXml(credit)}</text>`;
  }

  const svgOverlay = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <defs>
        <filter id="txtShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="4" stdDeviation="${stdDev}" flood-color="#000000" flood-opacity="0.78"/>
        </filter>
      </defs>
      ${textEls}
      ${creditEl}
    </svg>`
  );

  const jpegBuf = await sharp(baseBuf)
    .composite([
      { input: gradPng, top: 0, left: 0 },
      { input: svgOverlay, top: 0, left: 0 },
    ])
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer();

  return {
    format: fmtName,
    width: W,
    height: H,
    fontSize: size,
    lines,
    buffer: jpegBuf,
  };
}

app.post('/api/feelgood-card', upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a photo.' });
    }
    const rawText = String(req.body?.text || '').trim();
    if (!rawText) {
      return res.status(400).json({ error: 'Please enter the sentence text.' });
    }
    const text = smartQuotes(rawText);
    const prefix =
      String(req.body?.prefix || 'feelgood')
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, '-') || 'feelgood';
    const credit = String(req.body?.credit || '').trim();
    const storyMode = ['auto', 'cover', 'fit'].includes(req.body?.storyMode)
      ? req.body.storyMode
      : 'auto';

    const focusParts = String(req.body?.focus || '0.5,0.4')
      .split(',')
      .map((v) => Number(v.trim()));
    const fx = Number.isFinite(focusParts[0]) ? Math.min(Math.max(focusParts[0], 0), 1) : 0.5;
    const fy = Number.isFinite(focusParts[1]) ? Math.min(Math.max(focusParts[1], 0), 1) : 0.4;

    const reqFormats = String(req.body?.formats || 'feed')
      .split(',')
      .map((f) => f.trim().toLowerCase())
      .filter((f) => f in CARD_FORMATS);
    const formats = reqFormats.length > 0 ? reqFormats : ['feed'];

    // Normalize orientation from EXIF and convert to working buffer
    let workImg = sharp(req.file.buffer).rotate().removeAlpha();
    let meta = await workImg.metadata();
    let sw = meta.width;
    let sh = meta.height;

    const precropStr = String(req.body?.precrop || '').trim();
    if (precropStr) {
      const nums = precropStr.split(',').map((n) => Math.round(Number(n.trim())));
      if (nums.length !== 4 || nums.some((n) => !Number.isFinite(n))) {
        return res.status(400).json({ error: 'Precrop must be x0,y0,x1,y1 in pixels.' });
      }
      const [x0, y0, x1, y1] = nums;
      const left = Math.max(0, x0);
      const top = Math.max(0, y0);
      const width = Math.min(sw - left, x1 - left);
      const height = Math.min(sh - top, y1 - top);
      if (width <= 0 || height <= 0) {
        return res.status(400).json({ error: 'Invalid precrop coordinates.' });
      }
      const croppedBuf = await workImg.extract({ left, top, width, height }).png().toBuffer();
      workImg = sharp(croppedBuf);
      sw = width;
      sh = height;
    }

    const srcBuf = await workImg.png().toBuffer();

    const outputs = [];
    const zip = new JSZip();
    for (const fmt of formats) {
      const rendered = await renderCard(srcBuf, sw, sh, text, fmt, credit, fx, fy, storyMode);
      const filename = `${prefix}-${fmt}.jpg`;
      zip.file(filename, rendered.buffer);
      outputs.push({
        format: fmt,
        filename,
        width: rendered.width,
        height: rendered.height,
        fontSize: rendered.fontSize,
        lines: rendered.lines,
        dataUrl: `data:image/jpeg;base64,${rendered.buffer.toString('base64')}`,
      });
    }

    const captionText = String(req.body?.caption || '').trim();
    if (captionText) {
      zip.file('caption.txt', captionText);
    }

    const zipBuf = await zip.generateAsync({ type: 'nodebuffer' });

    res.json({
      prefix,
      text,
      sourceSize: { width: sw, height: sh },
      outputs,
      zipFilename: `${prefix}-images.zip`,
      zipDataUrl: `data:application/zip;base64,${zipBuf.toString('base64')}`,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, HOST, () => {
  console.log(`Early Bird Times Social Assistant listening on http://${HOST}:${PORT}`);
});
