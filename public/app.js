// Tab switching
const tabBtns = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
    tabPanels.forEach((p) => p.classList.toggle('active', p.id === `tab-${target}`));
  });
});

// ---------------------------------------------------------------------------
// 1. Feel-good Card Generator
// ---------------------------------------------------------------------------
const fgPhotoInput = document.getElementById('fg-photo');
const focusPickerWrap = document.getElementById('focus-picker-wrap');
const focusPreviewImg = document.getElementById('focus-preview-img');
const focusStage = document.getElementById('focus-stage');
const focusDot = document.getElementById('focus-dot');
const focusReadout = document.getElementById('focus-readout');
const fgFocusInput = document.getElementById('fg-focus');
const fgForm = document.getElementById('feelgood-form');
const fgSubmit = document.getElementById('fg-submit');
const fgError = document.getElementById('fg-error');
const fgEmpty = document.getElementById('fg-empty');
const fgResults = document.getElementById('fg-results');
const fgMeta = document.getElementById('fg-meta');
const fgZipLink = document.getElementById('fg-zip-link');
const fgImagesGrid = document.getElementById('fg-images-grid');

fgPhotoInput.addEventListener('change', () => {
  const file = fgPhotoInput.files?.[0];
  if (!file) {
    focusPickerWrap.classList.add('hidden');
    return;
  }
  const url = URL.createObjectURL(file);
  focusPreviewImg.src = url;
  focusPickerWrap.classList.remove('hidden');
});

focusStage.addEventListener('click', (e) => {
  const rect = focusPreviewImg.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const fx = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
  const fy = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
  const fxStr = fx.toFixed(2);
  const fyStr = fy.toFixed(2);
  fgFocusInput.value = `${fxStr},${fyStr}`;
  focusReadout.textContent = `${fxStr}, ${fyStr}`;
  focusDot.style.left = `${fx * 100}%`;
  focusDot.style.top = `${fy * 100}%`;
});

fgForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  fgError.classList.add('hidden');

  const file = fgPhotoInput.files?.[0];
  if (!file) {
    fgError.textContent = 'Please select a photo.';
    fgError.classList.remove('hidden');
    return;
  }

  const selectedFmts = Array.from(fgForm.querySelectorAll('input[name="fmt"]:checked')).map(
    (el) => el.value
  );
  if (selectedFmts.length === 0) {
    fgError.textContent = 'Select at least one output format.';
    fgError.classList.remove('hidden');
    return;
  }

  const fd = new FormData();
  fd.append('photo', file);
  fd.append('text', document.getElementById('fg-text').value);
  fd.append('prefix', document.getElementById('fg-prefix').value);
  fd.append('credit', document.getElementById('fg-credit').value);
  fd.append('focus', fgFocusInput.value);
  fd.append('precrop', document.getElementById('fg-precrop').value);
  fd.append('storyMode', document.getElementById('fg-story-mode').value);
  fd.append('formats', selectedFmts.join(','));
  fd.append('caption', document.getElementById('fg-caption').value);

  fgSubmit.disabled = true;
  fgSubmit.textContent = 'Rendering...';

  try {
    const resp = await fetch('/api/feelgood-card', { method: 'POST', body: fd });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Failed to generate card');

    fgEmpty.classList.add('hidden');
    fgResults.classList.remove('hidden');
    fgMeta.textContent = `Source: ${data.sourceSize.width}x${data.sourceSize.height} | ${data.outputs.length} format(s)`;
    fgZipLink.href = data.zipDataUrl;
    fgZipLink.download = data.zipFilename;

    fgImagesGrid.innerHTML = '';
    data.outputs.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'rendered-item';

      const img = document.createElement('img');
      img.src = item.dataUrl;
      img.alt = item.filename;

      const foot = document.createElement('div');
      foot.className = 'rendered-item-foot';

      const info = document.createElement('span');
      info.className = 'mono';
      info.textContent = `${item.width}x${item.height} (${item.fontSize}px, ${item.lines.length}L)`;

      const dl = document.createElement('a');
      dl.href = item.dataUrl;
      dl.download = item.filename;
      dl.className = 'btn btn-outline';
      dl.textContent = 'JPG';

      foot.append(info, dl);
      card.append(img, foot);
      fgImagesGrid.appendChild(card);
    });
  } catch (err) {
    fgError.textContent = err.message;
    fgError.classList.remove('hidden');
  } finally {
    fgSubmit.disabled = false;
    fgSubmit.textContent = 'Generate Card';
  }
});

// Pre-fill date for feelgood-log helper
const fgLogDate = document.getElementById('fg-log-date');
fgLogDate.value = new Date().toLocaleDateString('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

document.getElementById('fg-log-save').addEventListener('click', async () => {
  const statusEl = document.getElementById('fg-log-status');
  const date = fgLogDate.value.trim();
  const star = document.getElementById('fg-log-star').value.trim();
  const angle = document.getElementById('fg-log-angle').value.trim();
  statusEl.textContent = '';
  if (!date || !star || !angle) {
    statusEl.textContent = 'Fill date, star, and angle first.';
    return;
  }
  try {
    const resp = await fetch('/api/feelgood-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, star, angle }),
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Could not append log');
    statusEl.textContent = 'Added to feelgood-log.md';
    loadSummary();
  } catch (err) {
    statusEl.textContent = err.message;
  }
});

// ---------------------------------------------------------------------------
// 2. Facebook Link Preview Checker
// ---------------------------------------------------------------------------
const fbForm = document.getElementById('fbcheck-form');
const fbSubmit = document.getElementById('fb-submit');
const fbError = document.getElementById('fb-error');
const fbResults = document.getElementById('fb-results');

function appendKv(dl, key, val) {
  const dt = document.createElement('dt');
  dt.textContent = key;
  const dd = document.createElement('dd');
  dd.textContent = val ?? '—';
  dl.append(dt, dd);
}

fbForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  fbError.classList.add('hidden');
  fbResults.classList.add('hidden');

  const url = document.getElementById('fb-url').value.trim();
  fbSubmit.disabled = true;
  fbSubmit.textContent = 'Checking...';

  try {
    const resp = await fetch('/api/fbcheck', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Check failed');

    const banner = document.getElementById('fb-status-banner');
    banner.className = data.allGood ? 'alert alert-ok' : 'alert alert-warn';
    banner.textContent = data.allGood
      ? 'All good: the preview should show the title, description, and image correctly.'
      : `Found ${data.problems.length} problem(s) with this link preview.`;

    const notesBox = document.getElementById('fb-notes-box');
    if (data.notes.length > 0) {
      notesBox.textContent = data.notes.join(' ');
      notesBox.classList.remove('hidden');
    } else {
      notesBox.classList.add('hidden');
    }

    const probsBox = document.getElementById('fb-problems-box');
    const probsList = document.getElementById('fb-problems-list');
    probsList.innerHTML = '';
    if (data.problems.length > 0) {
      data.problems.forEach((p) => {
        const li = document.createElement('li');
        li.textContent = p;
        probsList.appendChild(li);
      });
      probsBox.classList.remove('hidden');
    } else {
      probsBox.classList.add('hidden');
    }

    const tagsDl = document.getElementById('fb-tags-dl');
    tagsDl.innerHTML = '';
    appendKv(tagsDl, 'Status', String(data.status));
    appendKv(tagsDl, 'Final URL', data.finalUrl);
    appendKv(tagsDl, 'og:title', data.og.title);
    appendKv(tagsDl, 'og:description', data.og.description);
    appendKv(tagsDl, 'og:url', data.og.url);
    appendKv(tagsDl, 'og:type', data.og.type);
    appendKv(tagsDl, 'canonical', data.og.canonical);
    appendKv(tagsDl, '<title>', data.titleTag);

    const imgDl = document.getElementById('fb-img-dl');
    imgDl.innerHTML = '';
    if (data.image) {
      appendKv(imgDl, 'Dimensions', `${data.image.width}x${data.image.height}`);
      appendKv(imgDl, 'Format', data.image.format);
      appendKv(imgDl, 'Size', `${data.image.kb} KB`);
      appendKv(imgDl, 'Content-Type', data.image.contentType);
      appendKv(imgDl, 'Image URL', data.image.url);
    } else {
      appendKv(imgDl, 'Image', 'None detected');
    }

    const previewCard = document.getElementById('fb-preview-card');
    previewCard.innerHTML = '';
    if (data.image?.url) {
      const img = document.createElement('img');
      img.src = data.image.url;
      img.alt = data.og.title || 'Preview';
      previewCard.appendChild(img);
    }
    const body = document.createElement('div');
    body.className = 'og-preview-body';
    const domain = document.createElement('div');
    domain.className = 'og-preview-domain';
    try {
      domain.textContent = new URL(data.finalUrl).hostname;
    } catch {
      domain.textContent = '';
    }
    const title = document.createElement('div');
    title.className = 'og-preview-title';
    title.textContent = data.og.title || data.titleTag || '(No title)';
    const desc = document.createElement('div');
    desc.className = 'og-preview-desc';
    desc.textContent = data.og.description || '(No description)';
    body.append(domain, title, desc);
    previewCard.appendChild(body);

    fbResults.classList.remove('hidden');
  } catch (err) {
    fbError.textContent = err.message;
    fbError.classList.remove('hidden');
  } finally {
    fbSubmit.disabled = false;
    fbSubmit.textContent = 'Check URL';
  }
});

// ---------------------------------------------------------------------------
// 3. Duplicate Check & Logs
// ---------------------------------------------------------------------------
const dupForm = document.getElementById('dup-search-form');
const dupResults = document.getElementById('dup-results');

dupForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const q = document.getElementById('dup-query').value.trim();
  if (!q) return;

  dupResults.innerHTML = '<span class="mono">Searching...</span>';
  dupResults.classList.remove('hidden');

  try {
    const resp = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
    const data = await resp.json();
    dupResults.innerHTML = '';

    const summary = document.createElement('p');
    summary.className = 'mono';
    summary.textContent = `${data.total} match(es) for "${data.query}"`;
    dupResults.appendChild(summary);

    data.matches.forEach((m) => {
      const item = document.createElement('div');
      item.className = 'dup-item';
      const badge = document.createElement('span');
      badge.className = 'dup-badge';
      badge.textContent = `${m.source}:${m.lineNumber}`;
      const txt = document.createElement('span');
      txt.textContent = m.text;
      item.append(badge, txt);
      dupResults.appendChild(item);
    });
  } catch (err) {
    dupResults.textContent = err.message;
  }
});

async function loadSummary() {
  try {
    const resp = await fetch('/api/summary');
    const data = await resp.json();

    const fgTbody = document.querySelector('#recent-feelgood-table tbody');
    fgTbody.innerHTML = '';
    (data.recentFeelgood || []).forEach((row) => {
      const tr = document.createElement('tr');
      ['Date', 'Star (show)', 'Story angle'].forEach((k) => {
        const td = document.createElement('td');
        td.textContent = row[k] || '';
        tr.appendChild(td);
      });
      fgTbody.appendChild(tr);
    });

    const artTbody = document.querySelector('#recent-articles-table tbody');
    artTbody.innerHTML = '';
    (data.recentArticles || []).forEach((row) => {
      const tr = document.createElement('tr');
      const tdTitle = document.createElement('td');
      tdTitle.textContent = row.Title || '';
      const tdSlug = document.createElement('td');
      tdSlug.className = 'mono';
      tdSlug.textContent = row.Slug || '';
      const tdStatus = document.createElement('td');
      tdStatus.textContent = row['Live URL'] || '';
      tr.append(tdTitle, tdSlug, tdStatus);
      artTbody.appendChild(tr);
    });
  } catch {
    // ignore
  }
}

// ---------------------------------------------------------------------------
// 4. Rulebooks & Queues Browser
// ---------------------------------------------------------------------------
const docsNav = document.getElementById('docs-nav');
const docTitle = document.getElementById('doc-title');
const docContent = document.getElementById('doc-content');
const docCopy = document.getElementById('doc-copy');

async function loadDoc(id, activeBtn) {
  document.querySelectorAll('.docs-nav-btn').forEach((b) => b.classList.remove('active'));
  if (activeBtn) activeBtn.classList.add('active');
  docContent.textContent = 'Loading...';
  try {
    const resp = await fetch(`/api/docs/${encodeURIComponent(id)}`);
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Could not load document');
    docTitle.textContent = `${data.label} (${data.rel})`;
    docContent.textContent = data.content;
  } catch (err) {
    docContent.textContent = err.message;
  }
}

async function initDocs() {
  try {
    const resp = await fetch('/api/docs');
    const data = await resp.json();
    docsNav.innerHTML = '';

    let lastGroup = '';
    let firstBtn = null;
    let firstId = null;

    data.docs.forEach((doc) => {
      if (doc.group !== lastGroup) {
        const grp = document.createElement('li');
        grp.className = 'docs-group-label';
        grp.textContent = doc.group;
        docsNav.appendChild(grp);
        lastGroup = doc.group;
      }
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'docs-nav-btn';
      btn.textContent = doc.label;
      btn.addEventListener('click', () => loadDoc(doc.id, btn));
      li.appendChild(btn);
      docsNav.appendChild(li);

      if (!firstBtn) {
        firstBtn = btn;
        firstId = doc.id;
      }
    });

    if (firstId) {
      loadDoc(firstId, firstBtn);
    }
  } catch (err) {
    docContent.textContent = err.message;
  }
}

docCopy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(docContent.textContent);
    docCopy.textContent = 'Copied';
    setTimeout(() => {
      docCopy.textContent = 'Copy Text';
    }, 1500);
  } catch {
    // ignore clipboard errors
  }
});

loadSummary();
initDocs();
