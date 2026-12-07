import { useEffect } from 'react';

// The one signature effect of the site: the page is dim, and the cursor
// carries a lantern that lights the area around it. It is switched off on
// touch screens and for people who prefer reduced motion.
export default function Lantern() {
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || calm.matches) return undefined;

    const root = document.documentElement;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 3;
    let frame = 0;

    const paint = () => {
      frame = 0;
      root.style.setProperty('--lx', `${x}px`);
      root.style.setProperty('--ly', `${y}px`);
    };
    const move = (e) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    paint();
    document.body.classList.add('lantern-on');
    window.addEventListener('pointermove', move);

    return () => {
      window.removeEventListener('pointermove', move);
      if (frame) cancelAnimationFrame(frame);
      document.body.classList.remove('lantern-on');
    };
  }, []);

  return null;
}
