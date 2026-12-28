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

// ----- Browser features: year, Pakistan clock, back to top -----
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

const clockEl = document.getElementById('pktClock');
const tick = () => {
  if (clockEl) {
    clockEl.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Karachi' });
  }
};
tick();
setInterval(tick, 1000);

const toTop = document.getElementById('toTop');
if (toTop) {
  window.addEventListener('scroll', () => {
    toTop.hidden = window.scrollY < 300;
  });
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ----- Greet returning visitors with a cookie -----
const greetForm = document.getElementById('greetForm');
if (greetForm) {
  const greeting = document.getElementById('greeting');
  const readCookie = (key) => {
    const hit = document.cookie.split('; ').find((row) => row.startsWith(`${key}=`));
    return hit ? decodeURIComponent(hit.split('=')[1]) : '';
  };
  const showGreeting = (name) => {
    greeting.textContent = name === ''
      ? 'Tell us your name and we will greet you next time.'
      : `Welcome back, ${name}!`;
  };
  showGreeting(readCookie('pkrVisitor'));
  greetForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = greetForm.elements.visitorName.value.trim();
    if (name === '') {
      greeting.textContent = 'Please type your name first.';
      return;
    }
    document.cookie = `pkrVisitor=${encodeURIComponent(name)}; max-age=${60 * 60 * 24 * 30}; path=/; SameSite=Lax`;
    showGreeting(name);
    greetForm.reset();
  });
}

// ----- Rates page: load JSON, build cards, filter, search, convert -----
const grid = document.getElementById('rateGrid');
if (grid) {
  const searchBox = document.getElementById('search');
  const regionBox = document.getElementById('regions');
  const countEl = document.getElementById('count');
  const amountEl = document.getElementById('amount');
  const currencyEl = document.getElementById('currency');
  const directionEl = document.getElementById('direction');
  const resultEl = document.getElementById('convResult');
  let currencies = [];
  let region = 'All';

  const formatNumber = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

  const makeCard = (c) => {
    const card = document.createElement('article');
    card.className = 'rate-card';
    const img = document.createElement('img');
    img.src = c.image;
    img.alt = c.alt;
    img.width = 56;
    img.height = 56;
    const title = document.createElement('h3');
    title.textContent = `${c.name} (${c.code})`;
    const tag = document.createElement('span');
    tag.className = 'region';
    tag.textContent = c.region;
    const value = document.createElement('p');
    value.className = 'value';
    value.textContent = `1 ${c.code} = Rs ${formatNumber(c.pkrPerUnit)}`;
    card.append(img, title, tag, value);
    return card;
  };

  const showCards = () => {
    const term = searchBox.value.trim().toLowerCase();
    const list = currencies
      .filter((c) => region === 'All' || c.region === region)
      .filter((c) => `${c.name} ${c.code}`.toLowerCase().includes(term));
    grid.replaceChildren(...list.map(makeCard));
    const average = list.length === 0
      ? 0
      : list.reduce((sum, c) => sum + c.pkrPerUnit, 0) / list.length;
    countEl.textContent = list.length === 0
      ? 'No currency matches your search.'
      : `Showing ${list.length} currencies. Average value: Rs ${formatNumber(average)}.`;
  };

  const makeRegionButtons = () => {
    const regions = ['All', ...new Set(currencies.map((c) => c.region))];
    const buttons = regions.map((name) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = name;
      btn.className = name === region ? 'on' : '';
      btn.addEventListener('click', () => {
        region = name;
        regionBox.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === btn));
        showCards();
      });
      return btn;
    });
    regionBox.replaceChildren(...buttons);
  };

  const fillCurrencyList = () => {
    const options = currencies.map((c) => {
      const opt = document.createElement('option');
      opt.value = c.code;
      opt.textContent = `${c.code} - ${c.name}`;
      return opt;
    });
    currencyEl.replaceChildren(...options);
  };

  const convert = () => {
    const amount = Number(amountEl.value);
    const chosen = currencies.find((c) => c.code === currencyEl.value);
    if (!chosen || amountEl.value === '' || Number.isNaN(amount) || amount < 0) {
      resultEl.textContent = 'Enter a valid amount to convert.';
      return;
    }
    resultEl.textContent = directionEl.value === 'toPkr'
      ? `${formatNumber(amount)} ${chosen.code} = Rs ${formatNumber(amount * chosen.pkrPerUnit)}`
      : `Rs ${formatNumber(amount)} = ${formatNumber(amount / chosen.pkrPerUnit)} ${chosen.code}`;
  };

  const start = async () => {
    try {
      const response = await fetch('data/items.json');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      currencies = await response.json();
      makeRegionButtons();
      fillCurrencyList();
      showCards();
      convert();
    } catch (err) {
      countEl.textContent = 'Sorry, the rates could not be loaded. Please try again later.';
      console.error(err);
    }
  };

  searchBox.addEventListener('input', showCards);
  [amountEl, currencyEl, directionEl].forEach((el) => el.addEventListener('input', convert));
  document.getElementById('converter').addEventListener('submit', (event) => event.preventDefault());
  start();
}

// ----- Contact form validation -----
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const statusEl = document.getElementById('formStatus');
  const mailRule = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const f = contactForm.elements;
    const problems = [];
    contactForm.querySelectorAll('.bad').forEach((el) => el.classList.remove('bad'));
    const mark = (field, text) => {
      problems.push(text);
      f[field].classList.add('bad');
    };

    if (f.fullName.value.trim() === '') mark('fullName', 'Please enter your name.');
    if (f.mail.value.trim() === '') mark('mail', 'Please enter your email.');
    else if (!mailRule.test(f.mail.value.trim())) mark('mail', 'That email address does not look valid.');
    if (f.reason.value === '') mark('reason', 'Please choose a reason.');
    if (f.note.value.trim().length < 10) mark('note', 'Write at least 10 characters in your message.');

    if (problems.length > 0) {
      statusEl.className = 'status error';
      statusEl.textContent = problems.join(' ');
      return;
    }
    statusEl.className = 'status ok';
    statusEl.textContent = `Thanks, ${f.fullName.value.trim()}. Your message was received.`;
    contactForm.reset();
  });
}
