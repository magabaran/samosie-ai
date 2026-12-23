document.documentElement.classList.add('js');

// Menu mobilne
const burger = document.querySelector('.burger');
const menu = document.querySelector('.menu');
if (burger && menu) {
  burger.addEventListener('click', () => {
    const otwarte = menu.classList.toggle('otwarte');
    burger.setAttribute('aria-expanded', otwarte);
    burger.textContent = otwarte ? '✕' : '☰';
  });
}

// Pojawianie się elementów przy przewijaniu
const elementy = document.querySelectorAll('.pokaz');
if ('IntersectionObserver' in window) {
  const obserwator = new IntersectionObserver(wpisy => {
    wpisy.forEach(w => { if (w.isIntersecting) { w.target.classList.add('widac'); obserwator.unobserve(w.target); } });
  }, { threshold: 0.12 });
  elementy.forEach(el => obserwator.observe(el));
} else {
  elementy.forEach(el => el.classList.add('widac'));
}
// zabezpieczenie: po 2,5 s pokaż wszystko, gdyby coś nie zadziałało
setTimeout(() => elementy.forEach(el => el.classList.add('widac')), 2500);

// Powiadomienia w hero (tylko strona główna)
const pow = document.querySelectorAll('.powiadomienie');
if (pow.length) {
  let nr = 0;
  pow[0].classList.add('aktywne');
  setInterval(() => {
    pow[nr].classList.remove('aktywne');
    nr = (nr + 1) % pow.length;
    pow[nr].classList.add('aktywne');
  }, 2600);
}

// Kalkulator oszczędności
const suwak = document.getElementById('godziny');
if (suwak) {
  const przelicz = () => {
    const h = +suwak.value;
    const rocznie = Math.round(h * 52 * 0.7);
    document.getElementById('godzinyW').textContent = h + ' h';
    document.getElementById('wynikH').textContent = rocznie.toLocaleString('pl-PL');
    document.getElementById('wynikZl').textContent = (rocznie * 80).toLocaleString('pl-PL') + ' zł';
  };
  suwak.addEventListener('input', przelicz);
  przelicz();
}

// Serduszka w podglądzie feedu
document.querySelectorAll('#posty .post').forEach(p => p.addEventListener('click', () => {
  const s = p.querySelector('.serce');
  const n = parseInt(s.textContent.replace(/\D/g, ''), 10);
  const polubiony = p.classList.toggle('polubiony');
  s.textContent = '♥ ' + (polubiony ? n + 1 : n - 1);
}));

// Delikatne przechylanie kafelków za myszką
if (matchMedia('(hover:hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('.kafel').forEach(k => {
    k.addEventListener('mousemove', e => {
      const r = k.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      k.style.transform = `translateY(-6px) perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
    });
    k.addEventListener('mouseleave', () => k.style.transform = '');
  });
}

// Formularz kontaktowy
// Dopóki w atrybucie action jest „TWOJ_ID”, formularz otwiera program pocztowy
// z gotową wiadomością. Po założeniu konta w Formspree wystarczy podmienić ID.
const formularz = document.getElementById('formularz');
if (formularz) {
  const komunikat = document.getElementById('komunikat');
  const pokaz = (tekst, typ) => { komunikat.textContent = tekst; komunikat.className = 'komunikat ' + typ; };

  formularz.addEventListener('submit', async e => {
    e.preventDefault();
    if (!formularz.checkValidity()) { formularz.reportValidity(); return; }
    const dane = new FormData(formularz);

    if (formularz.action.includes('TWOJ_ID')) {
      const linie = [];
      for (const [klucz, wartosc] of dane) {
        if (klucz.startsWith('_') || !String(wartosc).trim()) continue;
        linie.push(klucz + ': ' + wartosc);
      }
      const temat = 'Zapytanie ze strony – ' + (dane.get('Imię') || '');
      location.href = 'mailto:kontakt@samosie.io?subject=' + encodeURIComponent(temat) + '&body=' + encodeURIComponent(linie.join('\n'));
      pokaz('Otwieramy Twój program pocztowy z gotową wiadomością. Wystarczy kliknąć „Wyślij”.', 'ok');
      return;
    }

    const przycisk = formularz.querySelector('button[type=submit]');
    przycisk.disabled = true;
    try {
      const odp = await fetch(formularz.action, { method: 'POST', body: dane, headers: { Accept: 'application/json' } });
      if (!odp.ok) throw new Error();
      formularz.reset();
      pokaz('Dziękujemy! Odezwiemy się w ciągu 1 dnia roboczego.', 'ok');
    } catch {
      pokaz('Coś poszło nie tak. Napisz do nas bezpośrednio: kontakt@samosie.io', 'blad');
    } finally {
      przycisk.disabled = false;
    }
  });
}
