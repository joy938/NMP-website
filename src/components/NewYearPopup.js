'use client';

import { useEffect, useRef, useState } from 'react';

const NMP_NY_STARTS_AT = new Date('2026-12-25T00:00:00+06:00').getTime();
const NMP_NY_EXPIRES_AT = new Date('2027-01-09T23:59:59+06:00').getTime();
const NMP_NY_DISMISS_KEY = 'nmp_newyear_2027_dismissed_dhaka';
const SPARK_COLORS = ['#fde047', '#38bdf8', '#f472b6', '#ffffff'];
const GALADA_FONT_URL =
  'https://fonts.googleapis.com/css2?family=Galada&subset=bengali&display=swap';

function ensureGaladaFontLoaded() {
  if (typeof document === 'undefined') return Promise.resolve();
  if (!document.getElementById('nmp-galada-font-link')) {
    const link = document.createElement('link');
    link.id = 'nmp-galada-font-link';
    link.rel = 'stylesheet';
    link.href = GALADA_FONT_URL;
    document.head.appendChild(link);
  }
  if (!document.fonts?.load) return Promise.resolve();
  return Promise.allSettled([
    document.fonts.load('400 72px "Galada"'),
    document.fonts.load('700 36px "Hind Siliguri"'),
    document.fonts.ready,
  ]);
}

function getDhakaDateKey() {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch (_) {}
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function nmpNyShouldShow() {
  const now = Date.now();
  if (now < NMP_NY_STARTS_AT || now > NMP_NY_EXPIRES_AT) return false;
  try {
    return localStorage.getItem(NMP_NY_DISMISS_KEY) !== getDhakaDateKey();
  } catch (_) {
    return true;
  }
}

function drawStarFlower(ctx, r, points = 4) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? r : r * 0.38;
    const angle = (i * Math.PI) / points;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function fitTextFont(ctx, text, maxWidth, startSize, minSize, fontStack, weightPrefix = '') {
  let size = startSize;
  ctx.font = `${weightPrefix}${size}px ${fontStack}`.trim();
  while (size > minSize && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    ctx.font = `${weightPrefix}${size}px ${fontStack}`.trim();
  }
  return size;
}

function wrapTwoLines(ctx, text, maxWidth, maxLines = 2) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (lines.length < maxLines && current) {
    const usedCount =
      lines.join(' ').split(/\s+/).filter(Boolean).length +
      current.split(/\s+/).filter(Boolean).length;
    if (usedCount < words.length) {
      let tail = `${current} ${words.slice(usedCount).join(' ')}`;
      while (tail.length > 1 && ctx.measureText(`${tail}…`).width > maxWidth) {
        tail = tail.slice(0, -1).trim();
      }
      lines.push(`${tail}…`);
    } else {
      lines.push(current);
    }
  }
  return lines.slice(0, maxLines);
}

function drawStarRing(ctx, cx, cy) {
  ctx.save();
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.24)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 14]);
  ctx.beginPath();
  ctx.arc(cx, cy, 205, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  const flares = [
    [120, 120, 12],
    [960, 120, 12],
    [120, 1230, 10],
    [960, 1230, 10],
  ];
  ctx.fillStyle = 'rgba(253, 224, 71, 0.72)';
  for (const [fx, fy, r] of flares) {
    ctx.beginPath();
    ctx.moveTo(fx, fy - r);
    ctx.lineTo(fx + r * 0.28, fy - r * 0.28);
    ctx.lineTo(fx + r, fy);
    ctx.lineTo(fx + r * 0.28, fy + r * 0.28);
    ctx.lineTo(fx, fy + r);
    ctx.lineTo(fx - r * 0.28, fy + r * 0.28);
    ctx.lineTo(fx - r, fy);
    ctx.lineTo(fx - r * 0.28, fy - r * 0.28);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawCroppedCover(ctx, img, x, y, w, h, zoom = 1, offsetPctY = 0) {
  const natW = img.naturalWidth || 1;
  const natH = img.naturalHeight || 1;
  const ir = natW / natH;
  const tr = w / h;
  let sw = natW;
  let sh = natH;
  if (ir > tr) sw = natH * tr;
  else sh = natW / tr;
  sw /= zoom;
  sh /= zoom;
  let sx = (natW - sw) / 2;
  let sy = (natH - sh) / 2 + natH * (offsetPctY / 100) * 0.45;
  sx = Math.max(0, Math.min(natW - sw, sx));
  sy = Math.max(0, Math.min(natH - sh, sy));
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

export default function NewYearPopup() {
  const [open, setOpen] = useState(false);
  const [revealReady, setRevealReady] = useState(false);
  const [makerOpen, setMakerOpen] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('আনন্দে রঙিন হয়ে উঠুক আপনার ২০২৭ সাল');
  const [place, setPlace] = useState('নবীন মহাজন পাড়া');
  const [hasPhoto, setHasPhoto] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offsetY, setOffsetY] = useState(0);
  const [status, setStatus] = useState('');

  const backdropRef = useRef(null);
  const confettiRef = useRef(null);
  const cardCanvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const userPhotoRef = useRef(null);
  const grainPatternRef = useRef(null);
  const rafRef = useRef(null);
  const sparksRef = useRef([]);

  const stopSparks = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const canvas = confettiRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const createSparks = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const count = w < 600 ? 14 : 22;
    sparksRef.current = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: -20 - Math.random() * (h * 0.6),
      r: (w < 600 ? 6.5 : 8) + Math.random() * 6,
      points: i % 3 === 0 ? 5 : 4,
      vy: 0.85 + Math.random() * 1.25,
      swayAmp: 0.3 + Math.random() * 0.5,
      swayFreq: 0.015 + Math.random() * 0.012,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.05,
      alpha: 0.72 + Math.random() * 0.25,
      color: SPARK_COLORS[i % SPARK_COLORS.length],
    }));
  };

  const startSparks = () => {
    stopSparks();
    const canvas = confettiRef.current;
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    createSparks();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of sparksRef.current) {
        s.x += Math.sin(s.y * s.swayFreq) * s.swayAmp;
        s.y += s.vy;
        s.rot += s.vRot;
        if (s.y > canvas.height + 24) {
          s.y = -24;
          s.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.fillStyle = s.color;
        drawStarFlower(ctx, s.r, s.points);
        ctx.restore();
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    if (!nmpNyShouldShow()) return;
    let revealTimer;
    const openTimer = setTimeout(() => {
      setOpen(true);
      revealTimer = setTimeout(() => setRevealReady(true), 900);
    }, 250);
    return () => {
      clearTimeout(openTimer);
      clearTimeout(revealTimer);
      stopSparks();
    };
  }, []);

  useEffect(() => {
    if (!open) {
      stopSparks();
      return;
    }
    startSparks();
    const onResize = () => {
      const canvas = confettiRef.current;
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      createSparks();
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      stopSparks();
    };
  }, [open]);

  const getCaptionText = () => {
    const placeLabel = place.trim() || 'নবীন মহাজন পাড়া';
    const cleanName = name.trim();
    const msg = message.trim() || 'আনন্দে রঙিন হয়ে উঠুক আপনার ২০২৭ সাল';
    const sender = cleanName ? ` — ${cleanName}` : '';
    return `“${msg}”${sender} • শুভ নববর্ষ ২০২৭ (${placeLabel})`;
  };

  const renderCard = () => {
    const canvas = cardCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1080;
    const H = 1350;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(0.55, '#1e1b4b');
    bg.addColorStop(1, '#172554');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    if (!grainPatternRef.current) {
      const tile = document.createElement('canvas');
      tile.width = 96;
      tile.height = 96;
      const tCtx = tile.getContext('2d');
      if (tCtx) {
        const img = tCtx.createImageData(tile.width, tile.height);
        for (let i = 0; i < img.data.length; i += 4) {
          const v = (Math.random() - 0.5) * 24;
          img.data[i] = 220;
          img.data[i + 1] = 230;
          img.data[i + 2] = 255;
          img.data[i + 3] = Math.min(14, Math.abs(v));
        }
        tCtx.putImageData(img, 0, 0);
        grainPatternRef.current = ctx.createPattern(tile, 'repeat');
      }
    }
    if (grainPatternRef.current) {
      ctx.save();
      ctx.fillStyle = grainPatternRef.current;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    const glow = ctx.createRadialGradient(W / 2, 330, 40, W / 2, 330, 520);
    glow.addColorStop(0, 'rgba(250, 204, 21, 0.25)');
    glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    drawStarRing(ctx, W / 2, 345);

    ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(38, 38, W - 76, H - 76, 36);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.font = '800 34px "Hind Siliguri", sans-serif';
    ctx.fillText('✦ HAPPY NEW YEAR 2027 ✦', W / 2, 124);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 104px "Hind Siliguri", sans-serif';
    ctx.fillText('শুভ নববর্ষ', W / 2, 255);

    ctx.fillStyle = '#f59e0b';
    ctx.font = '800 132px "Hind Siliguri", sans-serif';
    ctx.fillText('২০২৭', W / 2, 412);

    const cleanName = name.trim();
    const rawMsg = message.trim() || 'আনন্দে রঙিন হয়ে উঠুক আপনার ২০২৭ সাল';
    const quoteText = `“${rawMsg}”`;
    const signatureText = cleanName ? `— ${cleanName}` : '';
    const placeLabel = place.trim() || 'নবীন মহাজন পাড়া';
    const photo = userPhotoRef.current;
    const nameFontStack = '"Galada", "Hind Siliguri", sans-serif';

    if (photo) {
      const photoW = 320;
      const photoH = 320;
      const photoX = 120;
      const photoY = 585;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(photoX, photoY, photoW, photoH, 34);
      ctx.clip();
      drawCroppedCover(ctx, photo, photoX, photoY, photoW, photoH, zoom, offsetY);
      ctx.restore();

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(photoX, photoY, photoW, photoH, 34);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(photoX + 10, photoY + 10, photoW - 20, photoH - 20, 26);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = '700 36px "Hind Siliguri", sans-serif';
      const msgLines = wrapTwoLines(ctx, quoteText, 460, 2);
      ctx.fillStyle = '#f8fafc';
      msgLines.forEach((line, idx) => {
        ctx.fillText(line, 485, 695 + idx * 50);
      });

      if (signatureText) {
        ctx.fillStyle = '#fde047';
        fitTextFont(ctx, signatureText, 460, 68, 34, nameFontStack);
        const sigY = 695 + msgLines.length * 50 + 48;
        ctx.fillText(signatureText, 485, Math.min(sigY, 895));
      }
    } else {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(120, 575, W - 240, 420, 32);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.textAlign = 'center';
      ctx.font = '700 44px "Hind Siliguri", sans-serif';
      const msgLines = wrapTwoLines(ctx, quoteText, 740, 2);
      ctx.fillStyle = '#f8fafc';
      msgLines.forEach((line, idx) => {
        ctx.fillText(line, W / 2, 705 + idx * 58);
      });

      if (signatureText) {
        ctx.fillStyle = '#fde047';
        fitTextFont(ctx, signatureText, 740, 84, 42, nameFontStack);
        const sigY = 705 + msgLines.length * 58 + 64;
        ctx.fillText(signatureText, W / 2, Math.min(sigY, 945));
      }
    }

    ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(220, 1245);
    ctx.lineTo(W - 220, 1245);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    fitTextFont(ctx, `${placeLabel} • নববর্ষের শুভেচ্ছা`, 860, 30, 20, '"Hind Siliguri", sans-serif', '700 ');
    ctx.fillText(`${placeLabel} • নববর্ষের শুভেচ্ছা`, W / 2, 1296);
  };

  useEffect(() => {
    if (!makerOpen) return;
    let cancelled = false;
    const draw = () => {
      if (!cancelled) renderCard();
    };
    ensureGaladaFontLoaded().then(draw).catch(draw);
    return () => {
      cancelled = true;
    };
  }, [makerOpen, name, message, place, hasPhoto, zoom, offsetY]);

  const handleClose = () => {
    stopSparks();
    setOpen(false);
  };

  const handleDismissToday = () => {
    try {
      localStorage.setItem(NMP_NY_DISMISS_KEY, getDhakaDateKey());
    } catch (_) {}
    handleClose();
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        userPhotoRef.current = img;
        setHasPhoto(true);
        setZoom(1);
        setOffsetY(0);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleClearPhoto = () => {
    userPhotoRef.current = null;
    setHasPhoto(false);
    setZoom(1);
    setOffsetY(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownload = () => {
    const canvas = cardCanvasRef.current;
    if (!canvas) return;
    try {
      const link = document.createElement('a');
      link.download = 'new-year-2027-card.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      setStatus('কার্ড ডাউনলোড শুরু হয়েছে।');
    } catch (_) {
      setStatus('ডাউনলোড ব্লক হয়েছে।');
    }
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(getCaptionText());
      setStatus('ক্যাপশন কপি হয়েছে।');
    } catch (_) {
      setStatus('ক্যাপশন কপি করা যায়নি।');
    }
  };

  const handleShare = async () => {
    const caption = getCaptionText();
    const canvas = cardCanvasRef.current;
    try {
      if (navigator.share && canvas?.toBlob) {
        const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
        if (blob) {
          const file = new File([blob], 'new-year-2027-card.png', { type: 'image/png' });
          if (!navigator.canShare || navigator.canShare({ files: [file] })) {
            await navigator.share({ title: 'শুভ নববর্ষ ২০২৭', text: caption, files: [file] });
            setStatus('শেয়ার সম্পন্ন হয়েছে।');
            return;
          }
        }
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
    handleDownload();
    await handleCopyCaption();
  };

  if (!open) return null;

  return (
    <div className="nmp-ny-root">
      <canvas id="nmp-ny-confetti" ref={confettiRef} />

      <div
        id="nmp-ny-backdrop"
        ref={backdropRef}
        className="nmp-ny-backdrop show"
        onClick={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        <div
          className="nmp-ny-shell"
          role="dialog"
          aria-modal="true"
          aria-label="নতুন বছরের শুভেচ্ছা"
          onClick={(e) => e.stopPropagation()}
        >
          <button type="button" className="nmp-ny-fixed-close" onClick={handleClose} aria-label="পপ-আপ বন্ধ করুন">
            ✕
          </button>

          <div className="nmp-ny-card">
            {!makerOpen ? (
              <div>
                <div className="nmp-ny-hero">
                  <div className="nmp-ny-year">HAPPY NEW YEAR</div>
                  <h1 className="nmp-ny-title">নতুন বছরের শুভেচ্ছা</h1>
                  <div className="nmp-ny-badge" aria-hidden="true">
                    <div className="nmp-ny-badge-ring" />
                    <div className="nmp-ny-badge-text">
                      <strong>২০২৭</strong>
                      <span>নববর্ষ</span>
                    </div>
                  </div>
                </div>

                <div className={`nmp-ny-reveal ${revealReady ? 'ready' : ''}`}>
                  <p className="nmp-ny-sub">
                    নবীন মহাজন পাড়া ও নবজাগরণ একতা সংঘের পক্ষ থেকে নতুন বছরের আন্তরিক শুভেচ্ছা।
                  </p>
                  <div className="nmp-ny-actions">
                    <button
                      type="button"
                      className="nmp-ny-btn nmp-ny-primary"
                      onClick={() => {
                        setMakerOpen(true);
                        if (backdropRef.current) backdropRef.current.scrollTop = 0;
                      }}
                    >
                      ফটোকার্ড বানান
                    </button>
                    <button type="button" className="nmp-ny-btn nmp-ny-secondary" onClick={handleDismissToday}>
                      আজ আর দেখাবেন না
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="nmp-ny-maker open">
                <div className="nmp-ny-maker-top">
                  <h3>নববর্ষ ফটোকার্ড মেকার</h3>
                  <button
                    type="button"
                    className="nmp-ny-btn nmp-ny-secondary"
                    style={{ padding: '6px 10px' }}
                    onClick={() => {
                      setMakerOpen(false);
                      setStatus('');
                      if (backdropRef.current) backdropRef.current.scrollTop = 0;
                    }}
                  >
                    ফিরুন
                  </button>
                </div>

                <input
                  className="nmp-ny-input"
                  type="text"
                  placeholder="আপনার নাম"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <input
                  className="nmp-ny-input"
                  type="text"
                  placeholder="আপনার মেসেজ"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <input
                  className="nmp-ny-input"
                  type="text"
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                />

                <div className="nmp-ny-row">
                  <label className="nmp-ny-btn nmp-ny-gold" style={{ textAlign: 'center' }}>
                    ছবি দিন (ঐচ্ছিক)
                    <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handlePhotoChange} />
                  </label>
                  {hasPhoto && (
                    <button type="button" className="nmp-ny-btn nmp-ny-secondary" onClick={handleClearPhoto}>
                      ছবি বাদ দিন
                    </button>
                  )}
                </div>

                {hasPhoto && (
                  <div className="nmp-ny-crop-box open">
                    <div className="nmp-ny-slider-row">
                      <span>জুম</span>
                      <input
                        type="range"
                        min="0.8"
                        max="1.8"
                        step="0.05"
                        value={zoom}
                        onChange={(e) => setZoom(parseFloat(e.target.value))}
                      />
                    </div>
                    <div className="nmp-ny-slider-row">
                      <span>ওপর/নিচ</span>
                      <input
                        type="range"
                        min="-50"
                        max="50"
                        step="2"
                        value={offsetY}
                        onChange={(e) => setOffsetY(parseFloat(e.target.value))}
                      />
                    </div>
                  </div>
                )}

                <canvas id="nmp-ny-canvas" ref={cardCanvasRef} />

                <div className="nmp-ny-row">
                  <button type="button" className="nmp-ny-btn nmp-ny-success" onClick={handleDownload}>
                    ডাউনলোড
                  </button>
                  <button type="button" className="nmp-ny-btn nmp-ny-share" onClick={handleShare}>
                    শেয়ার
                  </button>
                  <button type="button" className="nmp-ny-btn nmp-ny-secondary" onClick={handleCopyCaption}>
                    ক্যাপশন কপি
                  </button>
                </div>
                <div className="nmp-ny-status">{status}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .nmp-ny-root, .nmp-ny-root * { box-sizing: border-box; }
        .nmp-ny-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(5, 10, 22, 0.72);
          backdrop-filter: blur(8px);
          display: none;
          align-items: flex-start;
          justify-content: center;
          padding: 34px 16px 84px;
          z-index: 9990;
          overflow-y: auto;
        }
        .nmp-ny-backdrop.show { display: flex; }
        #nmp-ny-confetti {
          position: fixed;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 9985;
        }
        .nmp-ny-shell {
          position: relative;
          z-index: 9995;
          width: min(94vw, 440px);
          margin: auto;
        }
        .nmp-ny-fixed-close {
          position: sticky;
          top: 8px;
          margin-left: auto;
          margin-right: -12px;
          margin-bottom: -36px;
          width: 36px;
          height: 36px;
          border-radius: 999px;
          border: 2px solid #fde68a;
          background: #1e3a8a;
          color: #fef08a;
          font-size: 17px;
          font-weight: 900;
          line-height: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
          z-index: 10020;
          padding: 0;
        }
        .nmp-ny-fixed-close:hover {
          background: #172554;
          transform: scale(1.06);
        }
        .nmp-ny-card {
          width: 100%;
          border-radius: 26px;
          padding: 24px 20px 22px;
          background: linear-gradient(180deg, #fffdf7, #fef3c7 68%, #fde68a 100%);
          color: #0f172a;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.58);
          border: 2px solid rgba(217, 119, 6, 0.55);
          text-align: center;
          font-family: 'Hind Siliguri', system-ui, -apple-system, sans-serif;
        }
        .nmp-ny-hero {
          position: relative;
          padding: 14px 12px 12px;
          border-radius: 20px;
          background: radial-gradient(circle at top, rgba(30, 58, 138, 0.14), rgba(254, 243, 199, 0.35) 75%);
          border: 1px solid rgba(217, 119, 6, 0.35);
        }
        .nmp-ny-year {
          display: inline-block;
          padding: 3px 12px;
          border-radius: 999px;
          background: #0f172a;
          color: #fde047;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.08em;
          margin-bottom: 6px;
        }
        .nmp-ny-title {
          margin: 0 0 6px;
          font-size: 24px;
          font-weight: 900;
          color: #1e3a8a;
          text-shadow: 0 2px 12px rgba(250, 204, 21, 0.7);
        }
        .nmp-ny-badge {
          position: relative;
          margin: 0 auto;
          width: 148px;
          height: 148px;
          border-radius: 999px;
          background: radial-gradient(circle, #1d4ed8, #0f172a 78%);
          box-shadow: 0 12px 26px rgba(15, 23, 42, 0.35);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #fef08a;
          animation: nmpNyFloat 3s ease-in-out infinite;
        }
        .nmp-ny-badge-ring {
          position: absolute;
          inset: -4px;
          border-radius: 999px;
          border: 4px dashed #f59e0b;
          box-shadow: inset 0 0 0 2px rgba(254, 240, 138, 0.55);
          pointer-events: none;
          animation: nmpNySpin 9s linear infinite;
        }
        .nmp-ny-badge-text {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        .nmp-ny-badge strong {
          font-family: 'Hind Siliguri', sans-serif;
          font-size: 38px;
          line-height: 1.05;
          color: #fde047;
        }
        .nmp-ny-badge span {
          font-size: 13px;
          font-weight: 700;
          color: #e2e8f0;
          margin-top: 2px;
        }
        @keyframes nmpNySpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes nmpNyFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        .nmp-ny-reveal {
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .nmp-ny-reveal.ready { opacity: 1; transform: translateY(0); }
        .nmp-ny-sub { margin: 12px 0 14px; font-size: 13.5px; color: #334155; line-height: 1.5; }
        .nmp-ny-actions { display: flex; flex-direction: column; gap: 9px; }
        .nmp-ny-btn {
          border: 0;
          border-radius: 13px;
          padding: 10px 13px;
          font-size: 13.5px;
          font-weight: 800;
          cursor: pointer;
          font-family: inherit;
        }
        .nmp-ny-primary { background: #1e3a8a; color: #fef08a; }
        .nmp-ny-secondary { background: #e2e8f0; color: #0f172a; font-size: 12.5px; }
        .nmp-ny-success { background: #15803d; color: #ffffff; }
        .nmp-ny-gold { background: #d97706; color: #fffbeb; }
        .nmp-ny-share { background: #0f766e; color: #ffffff; }
        .nmp-ny-maker { display: none; text-align: left; gap: 8px; flex-direction: column; }
        .nmp-ny-maker.open { display: flex; }
        .nmp-ny-maker-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-right: 34px;
        }
        .nmp-ny-maker-top h3 { margin: 0; font-size: 16px; color: #1e3a8a; }
        .nmp-ny-input {
          width: 100%;
          padding: 9px 12px;
          border-radius: 11px;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          font-size: 13.5px;
          font-family: 'Hind Siliguri', system-ui, sans-serif;
        }
        .nmp-ny-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
        .nmp-ny-row > * { flex: 1 1 115px; }
        .nmp-ny-crop-box {
          display: none;
          background: rgba(255, 255, 255, 0.78);
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 8px 10px;
          gap: 6px;
          flex-direction: column;
          font-size: 12px;
          color: #334155;
        }
        .nmp-ny-crop-box.open { display: flex; }
        .nmp-ny-slider-row { display: flex; align-items: center; gap: 8px; }
        .nmp-ny-slider-row span { min-width: 58px; font-weight: 700; }
        .nmp-ny-slider-row input[type="range"] { flex: 1; accent-color: #1e3a8a; }
        #nmp-ny-canvas {
          width: 100%;
          max-height: 320px;
          object-fit: contain;
          border-radius: 16px;
          border: 1px solid #cbd5e1;
          background: #0f172a;
        }
        .nmp-ny-status {
          min-height: 18px;
          font-size: 12px;
          font-weight: 700;
          color: #15803d;
          text-align: center;
        }
      `}</style>
    </div>
  );
}