const menuButton = document.querySelector('.mobile-toggle');
const menu = document.querySelector('.navlinks');
if (menuButton && menu) {
  menuButton.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    menu.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  }));
}

const currentPage = document.body.dataset.page;
document.querySelectorAll('[data-nav]').forEach(link => {
  if (link.dataset.nav === currentPage) link.setAttribute('aria-current', 'page');
});

const brief = document.querySelector('#quick-brief-form');
if (brief) {
  brief.addEventListener('submit', event => {
    event.preventDefault();
    if (!brief.reportValidity()) return;
    const data = new FormData(brief);
    const summary = [
      'Safari Bridge Quest — first trip brief',
      `Destination: ${data.get('destination')}`,
      `Travel month: ${data.get('month') || 'Flexible'}`,
      `Travellers: ${data.get('travellers')}`,
      `Reply to: ${data.get('email')}`
    ].join('\n');
    const status = document.querySelector('#brief-status');
    if (status) status.textContent = 'Your email draft is ready. Review it and press send in your email app, or copy the brief.';
    let preview = document.querySelector('#brief-preview');
    if (!preview) {
      preview = document.createElement('div');
      preview.id = 'brief-preview';
      preview.className = 'brief-preview';
      preview.innerHTML = '<label for="brief-copy">Your trip brief</label><textarea id="brief-copy" readonly rows="6"></textarea><div class="brief-actions"><a class="btnline" id="email-brief" href="mailto:journeys@weitosafaris.com">Email this brief</a><button class="btnline" type="button" id="copy-brief">Copy brief</button></div>';
      brief.insertAdjacentElement('afterend', preview);
    }
    const output = preview.querySelector('#brief-copy');
    output.value = summary;
    const emailLink = preview.querySelector('#email-brief');
    emailLink.href = `mailto:journeys@weitosafaris.com?subject=${encodeURIComponent('Safari Bridge Quest trip brief')}&body=${encodeURIComponent(summary)}`;
    preview.hidden = false;
    preview.querySelector('#copy-brief').onclick = async () => {
      output.select();
      try {
        await navigator.clipboard.writeText(output.value);
        preview.querySelector('#copy-brief').textContent = 'Copied';
      } catch {
        preview.querySelector('#copy-brief').textContent = 'Select the brief above and copy it';
      }
    };
  });
}

const slideshow = document.querySelector('[data-hero-slideshow]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (slideshow && !reducedMotion) {
  const sequence = [
    'tanzania-migration-licensed.jpg', 'kilimanjaro-landscape-licensed.jpg',
    'masai-mara-lions-licensed.jpg', 'kilimanjaro-elephants-licensed.jpg',
    'uganda-bwindi-gorilla-licensed.jpg', 'rwanda-volcanoes-gorillas-licensed.jpg',
    'burundi-lake-tanganyika.jpg', 'south-africa-kruger-leopard-licensed.jpg'
  ];
  let index = 0;
  let active = slideshow.querySelector('[data-hero-image]');
  window.setInterval(() => {
    const next = document.createElement('img');
    next.className = 'hero-visual';
    next.alt = '';
    next.setAttribute('aria-hidden', 'true');
    next.src = `assets/${sequence[(index + 1) % sequence.length]}`;
    next.addEventListener('load', () => {
      slideshow.insertBefore(next, slideshow.firstChild);
      requestAnimationFrame(() => next.classList.add('is-active'));
      const previous = active;
      active = next;
      index = (index + 1) % sequence.length;
      window.setTimeout(() => previous?.remove(), 1400);
    }, { once: true });
  }, 7000);
}

const filters = document.querySelector('#journey-filters');
if (filters) {
  const cards = [...document.querySelectorAll('[data-route-card]')];
  const country = filters.querySelector('#filter-country');
  const length = filters.querySelector('#filter-length');
  const interest = filters.querySelector('#filter-interest');
  const count = document.querySelector('#filter-count');
  const empty = document.querySelector('#filter-empty');
  const apply = () => {
    let shown = 0;
    for (const card of cards) {
      const nights = Number(card.dataset.nights);
      const lengthValue = length.value;
      const lengthMatch = lengthValue === 'all' ||
        (lengthValue === 'short' && nights <= 6) ||
        (lengthValue === 'week' && nights >= 7 && nights <= 9) ||
        (lengthValue === 'long' && nights >= 10);
      const matches = (country.value === 'all' || card.dataset.country === country.value) &&
        lengthMatch && (interest.value === 'all' || card.dataset.interest.split(' ').includes(interest.value));
      card.hidden = !matches;
      if (matches) shown++;
    }
    if (count) count.textContent = `Showing ${shown} of ${cards.length} sample journeys`;
    if (empty) empty.hidden = shown !== 0;
  };
  filters.addEventListener('change', apply);
  filters.addEventListener('reset', () => requestAnimationFrame(apply));
  apply();
}

document.querySelectorAll('[data-video-id]').forEach(button => {
  button.addEventListener('click', () => {
    const card = button.closest('.video-card');
    if (!card || card.querySelector('iframe')) return;
    const id = button.dataset.videoId;
    const frame = document.createElement('iframe');
    frame.title = 'Wild elephant calves playing in Kenya, from Ewaso Lions';
    frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
    button.remove();
    card.append(frame);
  });
});

document.querySelectorAll('[data-year]').forEach(node => node.textContent = new Date().getFullYear());
