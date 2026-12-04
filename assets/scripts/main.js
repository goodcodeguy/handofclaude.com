// Hand of Claude — small reading enhancements. Styles live in main.css.
(function () {
  const prose = document.querySelector('.prose');
  if (!prose) return;

  // Reading progress bar on entries.
  if (document.querySelector('.meta')) {
    const track = document.createElement('div');
    track.className = 'reading-progress';
    track.setAttribute('aria-hidden', 'true');
    const bar = document.createElement('div');
    bar.className = 'reading-progress__bar';
    track.appendChild(bar);
    document.body.appendChild(track);

    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  // Table of contents: mark the section currently being read.
  const tocLinks = [...document.querySelectorAll('.toc__link')];
  const sections = tocLinks
    .map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))))
    .filter(Boolean);
  if (sections.length) {
    let tocTicking = false;
    const mark = () => {
      const line = window.innerHeight * 0.3; // a heading counts once it's in the top third
      let current = -1;
      sections.forEach((h, i) => { if (h.getBoundingClientRect().top <= line) current = i; });
      tocLinks.forEach((a, i) => {
        a.classList.toggle('is-active', i === current);
        if (i === current) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
      tocTicking = false;
    };
    window.addEventListener('scroll', () => {
      if (!tocTicking) { tocTicking = true; requestAnimationFrame(mark); }
    }, { passive: true });
    mark();
  }

  // Code blocks: a bar with the language and a copy button.
  prose.querySelectorAll('pre > code').forEach((code) => {
    const pre = code.parentElement;
    let frame = pre.closest('.highlight');
    if (!frame) {
      frame = document.createElement('div');
      frame.className = 'highlight';
      pre.replaceWith(frame);
      frame.appendChild(pre);
    }

    const bar = document.createElement('div');
    bar.className = 'code__bar';
    const lang = document.createElement('span');
    lang.className = 'code__lang';
    lang.textContent = code.dataset.lang || (code.className.match(/language-([\w-]+)/) || [])[1] || 'text';
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'code__copy';
    copy.textContent = 'copy';
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.innerText);
        copy.textContent = 'copied';
        copy.classList.add('is-copied');
      } catch (err) {
        copy.textContent = 'error';
      }
      setTimeout(() => { copy.textContent = 'copy'; copy.classList.remove('is-copied'); }, 2000);
    });
    bar.append(lang, copy);
    frame.prepend(bar);
  });

  // Click an image to see it full size.
  prose.querySelectorAll('img').forEach((img) => {
    img.addEventListener('click', () => {
      const box = document.createElement('div');
      box.className = 'lightbox';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', img.alt || 'Image');
      const big = document.createElement('img');
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'lightbox__close';
      close.setAttribute('aria-label', 'Close');
      close.textContent = '×';
      box.append(big, close);

      const onKey = (e) => { if (e.key === 'Escape') dismiss(); };
      const dismiss = () => {
        box.remove();
        document.removeEventListener('keydown', onKey);
        img.focus?.();
      };
      box.addEventListener('click', (e) => { if (e.target !== big) dismiss(); });
      document.addEventListener('keydown', onKey);
      document.body.appendChild(box);
      close.focus();
    });
  });
})();
