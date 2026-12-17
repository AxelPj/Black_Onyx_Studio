'use client';
import { useEffect, useRef, useState } from 'react';
import './PetalLoader.css';
import { useI18n } from '@/lib/useI18n';
const logo = '/logo/logo-white.webp';
// Pétales issus du PSD DawnFall (public/commun/petales/petale-01.webp … 21)
const PETALES = Array.from({ length: 21 }, (_, i) => `/commun/petales/petale-${String(i + 1).padStart(2, '0')}.webp`);

export default function PetalLoader({ show, label = 'Black Onyx Studio' }) {
  const canvas = useRef(null);
  const { t } = useI18n();
  const [mounted, setMounted] = useState(show);   // reste monté pendant le fondu de sortie

  if (show && !mounted) setMounted(true); // monté dès l'ouverture (ajustement pendant le rendu, sans effet)
  useEffect(() => {
    if (show) return undefined;
    const t = setTimeout(() => setMounted(false), 500); // démonté après le fondu de sortie
    return () => clearTimeout(t);
  }, [show]);

  useEffect(() => {
    if (!mounted) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cv = canvas.current, g = cv.getContext('2d');
    const imgs = PETALES.map((p) => { const im = new Image(); im.src = p; return im; });
    const R = (a, b) => a + Math.random() * (b - a);
    let W = 0, H = 0, raf = 0, last = performance.now(), t = 0;
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize(); addEventListener('resize', resize);

    const petal = (x, y) => ({
      im: imgs[(Math.random() * imgs.length) | 0], x, y,
      vx: R(60, 160), vy: R(70, 160), s: R(0.6, 1.4),
      rot: R(0, 6.28), vr: R(-1.5, 1.5), flip: R(0, 6.28), vf: R(1.5, 3), ph: R(0, 6.28), a: 0,
    });
    let P = Array.from({ length: 14 }, () => petal(R(0, W), R(0, H)));

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      g.clearRect(0, 0, W, H);
      if (Math.random() < 0.35 * dt * 60 / 2) P.push(petal(R(-60, W * 0.6), R(-60, -20)));
      P = P.filter((p) => {
        p.x += (p.vx + Math.sin(t * 1.6 + p.ph) * 40) * dt; p.y += p.vy * dt;
        p.rot += p.vr * dt; p.flip += p.vf * dt; p.a = Math.min(1, p.a + dt * 2);
        const im = p.im; if (im.complete && im.width) {
          const w = Math.max(im.width, 40) * p.s * 0.55, h = w * im.height / im.width;
          g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.scale(Math.cos(p.flip) * 0.9 + 0.1, 1);
          g.globalAlpha = p.a; g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
        }
        return p.x < W + 120 && p.y < H + 120;
      });
      if (P.length > 40) P.splice(0, P.length - 40);
      raf = requestAnimationFrame(loop);
    };
    if (!reduce) raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); };
  }, [mounted]);

  if (!mounted) return null;
  return (
    <div className={`bo-loader${show ? ' is-on' : ''}`} role="status" aria-live="polite" aria-busy={show}>
      <canvas ref={canvas} className="bo-loader__petals" aria-hidden="true" />
      <img className="bo-loader__logo" src={logo} alt={label} />
      <div className="bo-loader__bar" aria-hidden="true"><i /></div>
      <span className="bo-loader__sr">{t.commun.chargement}</span>
    </div>
  );
}
