import { initMolars } from './scenes';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const $$ = <T extends HTMLElement = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];

// ---------- headings rise word by word, blocks fade up ----------
function reveals() {
  $$('[data-h-lines]').forEach((el) => {
    const words = (el.textContent || '').trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => {
      const o = document.createElement('span'); o.className = 'hw';
      const n = document.createElement('span'); n.textContent = w; n.style.setProperty('--i', String(i));
      o.append(n); el.append(o); if (i < words.length - 1) el.append(' ');
    });
  });
  const io = new IntersectionObserver((list) => list.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -12% 0px' });
  // siblings that appear together are staggered a little
  $$('[data-h-rise]').forEach((el) => {
    const sib = [...(el.parentElement?.children || [])].filter((c) => c.hasAttribute('data-h-rise'));
    el.style.setProperty('--rd', `${Math.max(0, sib.indexOf(el)) * 0.08}s`);
    io.observe(el);
  });
  $$('[data-h-lines]').forEach((el) => io.observe(el));
}

// ---------- ask form: opens the messenger with the message filled in ----------
function form() {
  const f = document.querySelector<HTMLFormElement>('[data-h-form]');
  if (!f) return;
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(f);
    const val = (k: string) => String(d.get(k) || '').trim();
    const msg = (f.dataset.msg || '')
      .replace('{name}', val('name')).replace('{phone}', val('phone') || '-').replace('{question}', val('question'));
    const via = (e.submitter as HTMLButtonElement | null)?.value;
    const url = via === 'whatsapp'
      ? `https://wa.me/${f.dataset.wa}?text=${encodeURIComponent(msg)}`
      : `${f.dataset.tg}?text=${encodeURIComponent(msg)}`;
    document.dispatchEvent(new CustomEvent('saysmile:contact', { detail: via === 'whatsapp' ? 'whatsapp' : 'telegram' }));
    window.open(url, '_blank', 'noopener');
  });
}

export function initHome() {
  // Keep the first screen visible, independent of fonts, WebGL or network.
  if (!reduced && 'IntersectionObserver' in window) {
    reveals();
    $$('[data-h-rise], [data-h-lines]').forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) el.classList.add('is-in');
    });
    root.classList.add('h-js');
  }
  void initMolars();
  initStory();
  form();
}

// A normal vertical document when motion is reduced or the viewport is too short.
function initStory() {
  const story = document.querySelector<HTMLElement>('.story');
  if (!story) return;
  const pin = story.querySelector<HTMLElement>('.story-pin')!;
  const panels = $$('.scene').map(el => ({
    el, art: el.querySelector<HTMLElement>('.scene-object')!,
    copy: el.querySelector<HTMLElement>('.scene-copy')!,
    script: el.querySelector<HTMLElement>('.scene-script')!,
    chips: [...el.querySelectorAll<HTMLElement>('.scene-chip')]
  }));
  const dots = $$('[data-jump]');
  const allow = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 580px) and (min-width: 340px)');
  const last = panels.length - 1;
  let index = -1, raf = 0, pinned = false, range = 0;
  const ease = (n: number) => n*n*(3-2*n);
  const draw = () => {
    raf = 0;
    if (!pinned) return;
    const distance = -story.getBoundingClientRect().top;
    const progress = clamp(distance / range) * last;
    const active = Math.round(progress);
    if (active !== index) {
      index = active;
      story.dataset.index = String(index);
      dots.forEach((dot,i) => i === index ? dot.setAttribute('aria-current','step') : dot.removeAttribute('aria-current'));
      panels.forEach(({el},i) => { el.inert = i !== index; });
    }
    panels.forEach(({el,art,copy,script,chips},i) => {
      // Hold the focal point briefly before the curved page edge lifts away.
      const out = ease(clamp((progress-i-.13)/.74));
      const enter = ease(clamp((i-progress-.08)/.84));
      const amount = enter - out;
      el.style.transform = 'translate3d(0,'+ (-101*out) +'%,0)';
      el.style.borderRadius = out > 0 && out < 1 ? '0 0 52% 42% / 0 0 '+(Math.sin(out*Math.PI)*28)+'% '+(Math.sin(out*Math.PI)*21)+'%' : '';
      art.style.transform = 'translate3d(0,'+(enter*32+out*14)+'%,0) rotate('+(amount*13)+'deg) scale('+(1-.16*enter)+')';
      copy.style.transform = 'translate3d(0,'+(enter*45-out*16)+'%,0)';
      script.style.transform = 'translate3d(0,'+(enter*65+out*32)+'%,0)';
      chips.forEach((chip,k) => {
        const t = ease(clamp((progress - i + .4 - k*.09)/.28));
        chip.style.transform = 'translateX('+ ((1-t)*(k?55:-55)) +'%) scale('+(.7+.3*t)+')';
        chip.style.opacity = String(t);
        chip.inert = t < .3;
      });
    });
  };
  const measure = () => {
    pinned = allow.matches;
    story.classList.toggle('is-pinned', pinned);
    if (pinned && panels.some(p=>p.copy.offsetHeight > pin.offsetHeight - (innerWidth <=760 || innerWidth/innerHeight<=.9 ? 305 : 155))) {
      pinned = false;
      story.classList.remove('is-pinned');
    }
    if (!pinned) {
      index = -1;
      panels.forEach(({el,art,copy,script,chips}) => {
        [el,art,copy,script,...chips].forEach(part=>{part.removeAttribute('style');part.inert=false});
      });
      return;
    }
    range = Math.max(1,story.offsetHeight - pin.offsetHeight);
    draw();
  };
  const jump = (n:number) => {
    const top = story.getBoundingClientRect().top + scrollY;
    const y = n > last ? top + story.offsetHeight - 64 : top + range * n / last;
    const scroller = (window as Window & {__lenis?:import('lenis').default}).__lenis;
    if (scroller) scroller.scrollTo(y,{duration:.86});
    else window.scrollTo({top:y,behavior:'smooth'});
  };
  dots.forEach((dot,i)=>dot.addEventListener('click',()=>jump(i)));
  $$('[data-step]').forEach(button=>button.addEventListener('click',()=>{
    const step = button.dataset.step;
    jump(step==='down'?index+1:(index+(step==='prev'?-1:1)+panels.length)%panels.length);
  }));
  addEventListener('scroll',()=>{if (pinned && !raf) raf=requestAnimationFrame(draw)}, {passive:true});
  addEventListener('resize',measure);
  allow.addEventListener('change',measure);
  document.fonts.ready.then(measure);
  measure();
}
