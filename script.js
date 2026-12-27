document.documentElement.classList.add('js');

// Mobile menu
const menu = document.querySelector('.menu');
const nav = document.getElementById('nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.textContent = open ? 'Close' : 'Menu';
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });

// Gentle section reveals
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  });
  document.querySelectorAll('main section:not(.hero)').forEach(section => {
    section.classList.add('reveal');
    observer.observe(section);
  });
}

// Demonstration form: nothing is sent
const form = document.querySelector('form');
form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('.note').textContent = 'Your message looks complete. This is a demonstration, so it was not sent.';
});
