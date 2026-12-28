// PKR & Global Currency Rate Directory - one script for all pages.
// Each feature first checks that its elements exist on the current page.

// ----- Mobile menu -----
const navToggle = document.getElementById('navToggle');
const siteNav = document.getElementById('siteNav');
if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    const open = siteNav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
}

// ----- Dark mode remembered with localStorage -----
const themeToggle = document.getElementById('themeToggle');
const setTheme = (dark) => {
  document.body.classList.toggle('dark', dark);
  if (themeToggle) themeToggle.textContent = dark ? 'Light' : 'Dark';
};
let wantsDark = false;
try {
  wantsDark = localStorage.getItem('pkrTheme') === 'dark';
} catch (err) {
  wantsDark = false;
}
setTheme(wantsDark);
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark');
    setTheme(dark);
    try {
      localStorage.setItem('pkrTheme', dark ? 'dark' : 'light');
    } catch (err) {
      console.warn('Theme could not be saved', err);
    }
  });
}

