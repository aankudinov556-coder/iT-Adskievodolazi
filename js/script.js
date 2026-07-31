/* ============================================================
   Адские водолазы — скрипты
   Навигация, анимации, мемы, имитация отправки заявки
   ============================================================ */

const TERMINAL_LINES = [
    '$ чат джбт, проснись и работай',
    '> чат джбт: уже работаю, родненький',
    '$ git commit -m "фикс всего"',
    '> 404 файл не найден (опять)',
    '$ перезагрузка --force',
    '> стало только хуже (но быстрее)',
    '$ curl https://воздухан-индерстрис.рф',
    '> 404: сайт в разработке (уже 5 лет)',
    '$ echo "у меня всё работает"',
    '> самурай одобряет: цель и путь не нужны',
    '$ такси, подай машину',
    '> через NaN минут к вам подъедет [object Object] номер undefined',
    '$ водолаз.всплыть()',
    '> всплыть не удалось, всё тонет',
];

const QUOTES = [
    '«У настоящего самурая нет цели и пути. Есть только один универсальный ответ: „у меня всё работает“»',
    '«Пьяному не только море по колено, но и гора по плечо»',
    '«В детстве я думал, что английский — это русские слова латинскими буквами. Оказалось, это польский»',
    '«Склад ума ограбили. Ну и пусть — там всё равно пусто было»',
];

const SUCCESS_PHRASES = [
    'Заявка утонула. Мы её даже не читали.',
    'Заявка «отправлена» в никуда. Как обычно.',
    'Готово! Чат джбт уже написал ответ, но мы его не отправим.',
    'Имитация отправки удалась на 228%!',
    'Заявка принята. Принята во внимание. Не нами.',
    'Через NaN минут вам позвонят с [object Object] на том конце. Номер undefined.',
];

(function () {
    'use strict';

    /* ================= Header ================= */
    const header = document.getElementById('header');
    const onScroll = () => header.classList.toggle('header--scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    /* ================= Burger ================= */
    const burger = document.getElementById('burger');
    const nav = document.getElementById('nav');
    burger.addEventListener('click', () => {
        const open = nav.classList.toggle('is-open');
        burger.setAttribute('aria-expanded', String(open));
        document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach((a) =>
        a.addEventListener('click', () => {
            nav.classList.remove('is-open');
            burger.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        })
    );

    /* ================= Reveal on scroll ================= */
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

    /* ================= Счётчики ================= */
    const counters = document.querySelectorAll('[data-counter]');
    const counterObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const target = parseInt(el.dataset.counter, 10);
                const duration = 1400;
                const start = performance.now();
                const suffix = target >= 100 ? '%' : '+';
                const tick = (now) => {
                    const p = Math.min((now - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - p, 3);
                    el.textContent = Math.round(target * eased) + suffix;
                    if (p < 1) requestAnimationFrame(tick);
                    else el.textContent = target + suffix;
                };
                requestAnimationFrame(tick);
                counterObserver.unobserve(el);
            });
        },
        { threshold: 0.4 }
    );
    counters.forEach((el) => counterObserver.observe(el));

    /* ================= Терминал: печать строк ================= */
    const typingEl = document.getElementById('typing');
    if (typingEl) {
        let lineIndex = 0;
        let charIndex = 0;
        const type = () => {
            if (lineIndex >= TERMINAL_LINES.length) {
                lineIndex = 0;
                setTimeout(type, 5000);
                return;
            }
            const line = TERMINAL_LINES[lineIndex];
            if (charIndex === 0) typingEl.textContent = '';
            typingEl.textContent += line[charIndex];
            charIndex++;
            if (charIndex <= line.length) {
                setTimeout(type, 28 + Math.random() * 40);
            } else {
                charIndex = 0;
                lineIndex++;
                setTimeout(type, 900);
            }
        };
        setTimeout(type, 1400);
    }

    /* ================= Цитата-плашка: ротация ================= */
    const quoteEl = document.getElementById('quote-text');
    if (quoteEl) {
        let quoteIndex = 0;
        const rotateQuote = () => {
            quoteEl.style.opacity = '0';
            quoteEl.style.transform = 'translateY(6px)';
            setTimeout(() => {
                quoteIndex = (quoteIndex + 1) % QUOTES.length;
                quoteEl.textContent = QUOTES[quoteIndex];
                quoteEl.style.opacity = '1';
                quoteEl.style.transform = 'none';
            }, 400);
        };
        setInterval(rotateQuote, 5000);
    }

    /* ================= Мемы / lightbox ================= */
    const cards = Array.from(document.querySelectorAll('.meme-card'));
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbCaption = document.getElementById('lightbox-caption');
    const lbClose = document.getElementById('lightbox-close');
    const lbPrev = document.getElementById('lightbox-prev');
    const lbNext = document.getElementById('lightbox-next');
    let currentIndex = 0;

    const openLightbox = (index) => {
        currentIndex = index;
        const card = cards[index];
        const img = card.querySelector('img');
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lbCaption.textContent = card.dataset.title || '';
        lightbox.classList.add('is-open');
        document.body.style.overflow = 'hidden';
    };
    const closeLightbox = () => {
        lightbox.classList.remove('is-open');
        document.body.style.overflow = '';
    };
    const stepLightbox = (dir) => {
        openLightbox((currentIndex + dir + cards.length) % cards.length);
    };

    cards.forEach((card, i) => card.addEventListener('click', () => openLightbox(i)));
    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', (e) => { e.stopPropagation(); stepLightbox(-1); });
    lbNext.addEventListener('click', (e) => { e.stopPropagation(); stepLightbox(1); });
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('is-open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') stepLightbox(-1);
        if (e.key === 'ArrowRight') stepLightbox(1);
    });

    /* ================= Форма заказа (имитация) ================= */
    const form = document.getElementById('order-form');
    const statusEl = document.getElementById('form-status');
    const submitBtn = document.getElementById('form-submit');
    const fields = {
        name: document.getElementById('f-name'),
        contact: document.getElementById('f-contact'),
        service: document.getElementById('f-service'),
        desc: document.getElementById('f-desc'),
    };
    const budgetEl = document.getElementById('f-budget');

    const setStatus = (type, text) => {
        statusEl.textContent = text;
        statusEl.classList.remove('is-success', 'is-error');
        if (type) statusEl.classList.add(type === 'success' ? 'is-success' : 'is-error');
    };

    const validateField = (input) => {
        const errorEl = document.querySelector(`[data-error-for="${input.id}"]`);
        let message = '';
        if (input.required) {
            if (!input.value.trim()) message = 'Заполните это поле (или не надо)';
            else if (input.id === 'f-contact' && !/[@\d]/.test(input.value.trim())) message = 'Укажите telegram, email или телефон';
        }
        input.classList.toggle('is-invalid', Boolean(message));
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.classList.toggle('visible', Boolean(message));
        }
        return !message;
    };

    const validateForm = () => {
        let valid = true;
        Object.values(fields).forEach((input) => { if (!validateField(input)) valid = false; });
        return valid;
    };

    Object.values(fields).forEach((input) => {
        input.addEventListener('input', () => { if (input.classList.contains('is-invalid')) validateField(input); });
        input.addEventListener('change', () => validateField(input));
        input.addEventListener('blur', () => validateField(input));
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validateForm()) {
            const firstInvalid = form.querySelector('.is-invalid');
            if (firstInvalid) firstInvalid.focus();
            setStatus('error', 'Заполните обязательные поля. Мы бы и сами, но нам лень.');
            return;
        }

        submitBtn.classList.add('is-loading');
        submitBtn.disabled = true;
        setStatus(null, '');
        const fakeOrder = {
            name: fields.name.value,
            contact: fields.contact.value,
            service: fields.service.value,
            budget: budgetEl.value || 'не сказал',
            desc: fields.desc.value,
        };

        setTimeout(() => {
            setStatus('success', SUCCESS_PHRASES[Math.floor(Math.random() * SUCCESS_PHRASES.length)]);
            form.reset();
            submitBtn.classList.remove('is-loading');
            submitBtn.disabled = false;
            console.log('Заявка (имитация):', fakeOrder);
        }, 1500);
    });

    /* ================= Год в футере ================= */
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
