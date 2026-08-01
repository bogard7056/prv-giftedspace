/**
 * Gifted Space LP — Main JavaScript v6.0 "Blue Hour & Lantern"
 * Vanilla JS, performance-first. Designed for psychological safety —
 * gentle motion only, full prefers-reduced-motion support.
 */

(function () {
    'use strict';

    // ---- Utilities ----
    function throttle(fn, wait) {
        var last = 0;
        return function () {
            var args = arguments;
            var now = Date.now();
            if (now - last >= wait) {
                last = now;
                fn.apply(this, args);
            }
        };
    }

    function prefersReducedMotion() {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    // ---- Navbar scroll state ----
    function initNavbar() {
        var nav = document.getElementById('site-nav');
        if (!nav) return;

        var onScroll = throttle(function () {
            nav.classList.toggle('scrolled', window.scrollY > 60);
        }, 100);

        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    // ---- Mobile menu ----
    function initMobileMenu() {
        var btn = document.getElementById('nav-toggle');
        var menu = document.getElementById('mobile-menu');
        if (!btn || !menu) return;

        var isOpen = false;

        function setState(open) {
            isOpen = open;
            menu.classList.toggle('open', open);
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
            btn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
            menu.setAttribute('aria-hidden', open ? 'false' : 'true');
            document.body.style.overflow = open ? 'hidden' : '';
        }

        btn.addEventListener('click', function () { setState(!isOpen); });

        menu.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () { setState(false); });
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && isOpen) {
                e.stopImmediatePropagation();
                setState(false);
                btn.focus();
            }
        });

        // Focus trap while open
        menu.addEventListener('keydown', function (e) {
            if (e.key !== 'Tab' || !isOpen) return;
            var focusable = menu.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])');
            if (focusable.length === 0) return;
            var first = focusable[0];
            var last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        });
    }

    // ---- Scroll reveal ----
    function initReveal() {
        var elements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

        if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
            elements.forEach(function (el) { el.classList.add('revealed'); });
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

        elements.forEach(function (el) { observer.observe(el); });
    }

    // ---- In-page anchors: focus management only ----
    // Scrolling itself is CSS-driven (scroll-behavior + scroll-padding-top),
    // so the browser keeps native hash updates, history and deep links.
    function initAnchorFocus() {
        document.querySelectorAll('a[href^="#"]').forEach(function (link) {
            link.addEventListener('click', function () {
                var targetId = this.getAttribute('href');
                if (!targetId || targetId === '#') return;

                var target;
                try {
                    target = document.querySelector(targetId);
                } catch (err) {
                    return;
                }
                if (!target) return;

                target.setAttribute('tabindex', '-1');
                requestAnimationFrame(function () {
                    target.focus({ preventScroll: true });
                });
            });
        });
    }

    // ---- FAQ accordion ----
    // Progressive enhancement: answers are visible in static HTML (no-js);
    // JS collapses everything except the initially-open item.
    function initFAQ() {
        var items = document.querySelectorAll('.faq-item');

        items.forEach(function (item) {
            var trigger = item.querySelector('.faq-trigger');
            var answer = item.querySelector('.faq-answer');
            if (!trigger || !answer) return;

            if (!item.classList.contains('open')) {
                answer.hidden = true;
                trigger.setAttribute('aria-expanded', 'false');
            }

            trigger.addEventListener('click', function () {
                var isOpen = !answer.hidden;

                items.forEach(function (other) {
                    if (other === item) return;
                    var otherAnswer = other.querySelector('.faq-answer');
                    var otherTrigger = other.querySelector('.faq-trigger');
                    if (otherAnswer && !otherAnswer.hidden) {
                        otherAnswer.hidden = true;
                        other.classList.remove('open');
                        if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
                    }
                });

                answer.hidden = isOpen;
                item.classList.toggle('open', !isOpen);
                trigger.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
            });
        });
    }

    // ---- Next Saturday ----
    function initNextSaturday() {
        var el = document.getElementById('next-saturday');
        if (!el) return;

        var now = new Date();
        var daysUntilSat = (6 - now.getDay()) % 7;
        if (daysUntilSat === 0 && now.getHours() >= 17) daysUntilSat = 7;

        var nextSat = new Date(now);
        nextSat.setDate(now.getDate() + daysUntilSat);

        var dayNames = ['日', '月', '火', '水', '木', '金', '土'];
        el.textContent = '次回は ' + (nextSat.getMonth() + 1) + '/' + nextSat.getDate() +
            '（' + dayNames[nextSat.getDay()] + '）13:30〜16:30';
    }

    // ---- Quick exit (privacy) ----
    function initQuickExit() {
        var btn = document.getElementById('quick-exit');
        if (!btn) return;

        function exit() {
            window.location.replace('https://www.google.co.jp');
        }

        btn.addEventListener('click', exit);
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') exit();
        });
    }

    // ---- Mobile bottom bar ----
    function initBottomBar() {
        var bar = document.getElementById('bottom-bar');
        if (!bar) return;

        var handler = throttle(function () {
            var nearBottom = window.innerHeight + window.scrollY > document.body.scrollHeight - 420;
            bar.classList.toggle('visible', window.scrollY > window.innerHeight * 0.6 && !nearBottom);
        }, 100);

        window.addEventListener('scroll', handler, { passive: true });
        handler();
    }

    // ---- Pause ambient animations when tab hidden ----
    function initVisibilityHandler() {
        document.addEventListener('visibilitychange', function () {
            var state = document.hidden ? 'paused' : 'running';
            document.querySelectorAll('.blob, .lantern, .marquee-track, .float-chip').forEach(function (el) {
                el.style.animationPlayState = state;
            });
        });
    }

    // ---- Init ----
    function safeInit(fn) {
        try { fn(); } catch (e) {
            if (typeof console !== 'undefined' && console.error) {
                console.error('Init error:', e);
            }
        }
    }

    function init() {
        [
            initNavbar,
            initMobileMenu,
            initReveal,
            initAnchorFocus,
            initFAQ,
            initNextSaturday,
            initQuickExit,
            initBottomBar,
            initVisibilityHandler
        ].forEach(safeInit);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
