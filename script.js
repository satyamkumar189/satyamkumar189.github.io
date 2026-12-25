const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#nav-links');
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  }
});
const jobs = document.querySelector('.job-grid');
for (let i=0;i<50;i++) jobs.append(document.createElement('i'));
const copy = document.querySelector('.copy-email');
const status = document.querySelector('.copy-status');
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(copy.dataset.email);
    status.textContent = 'Email address copied.';
  } catch {
    status.textContent = 'Select and copy the email address above.';
  }
});
if ('IntersectionObserver' in window) {
  const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const intersection = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) links.forEach(link => link.classList.toggle('active', link.hash === '#' + entry.target.id));
    });
  }, {rootMargin:'-20% 0px -55% 0px'});
  links.forEach(link => {const section = document.querySelector(link.hash); if (section) intersection.observe(section)});
}
