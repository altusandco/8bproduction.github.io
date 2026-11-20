const hero = document.querySelector('.hero');
const media = hero.querySelector('.hero-media');
const controls = hero.querySelector('.hero-controls');
const pause = controls.querySelector('[data-hero-pause]');
const next = controls.querySelector('[data-hero-next]');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const templates = [...media.querySelectorAll('[data-hero-slide]')];
const slides = [media.querySelector('.hero-slide')];
let current = 0;
let paused = motion.matches;
let inView = true;
let timer;
let loading = false;

function scheduleSlide() {
  clearTimeout(timer);
  if (!paused && !motion.matches && inView && !document.hidden) {
    timer = setTimeout(advanceSlide, 6500);
  }
}

function updateControls() {
  pause.hidden = motion.matches;
  pause.textContent = paused ? 'Play' : 'Pause';
  scheduleSlide();
}

async function advanceSlide() {
  clearTimeout(timer);
  if (loading) return;
  loading = true;

  const index = (current + 1) % (templates.length + 1);
  let slide = slides[index];
  try {
    if (!slide) {
      slide = templates[index - 1].content.firstElementChild.cloneNode(true);
      slide.fetchPriority = 'low';
      media.append(slide);
      await slide.decode();
      slides[index] = slide;
    }
    slides[current].classList.remove('is-current');
    slide.classList.add('is-current');
    current = index;
  } catch {
    slide?.remove();
    paused = true;
  } finally {
    loading = false;
    updateControls();
  }
}

pause.addEventListener('click', () => {
  paused = !paused;
  updateControls();
});
next.addEventListener('click', advanceSlide);
document.addEventListener('visibilitychange', scheduleSlide);
motion.addEventListener('change', () => {
  paused = motion.matches;
  updateControls();
});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    scheduleSlide();
  });
  observer.observe(hero);
}
controls.hidden = false;
updateControls();

const filmLink = document.querySelector('.film-load');
filmLink.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const frame = filmLink.nextElementSibling.content.firstElementChild.cloneNode(true);
  filmLink.replaceWith(frame);
  frame.focus();
});
