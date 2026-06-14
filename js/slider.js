/* ============================================================================
   slider.js  —  one tiny dependency-free slider, reused for the banner AND the
   testimonials, plus the mobile hamburger toggle. Replaces Bootstrap's carousel
   (which needed jQuery + bootstrap.js). ~40 lines of actual logic.

   How a slide is shown/hidden:
   - All slides are grid-stacked in the same cell (see .slides in CSS), so they
     overlap. We fade between them by toggling the `is-active` class, which the
     CSS animates with opacity. No left/right pixel math needed — that's why a
     fade slider is the simplest robust approach for variable-height content.
   ========================================================================== */

// Wrap in a function so each slider on the page keeps its own state (current
// index, its own timer) without clashing with the others.
function initSlider(root) {
    const slides = Array.from(root.querySelectorAll('.slide'));
    if (slides.length === 0) return;

    const dotsWrap = root.querySelector('.slider-dots');

    // Start on whichever slide the HTML marked as active (default: first).
    let index = slides.findIndex(s => s.classList.contains('is-active'));
    if (index < 0) index = 0;

    // Build one dot button per slide. Generating them in JS (rather than hard-
    // coding) means the markup can't fall out of sync with the slide count.
    const dots = slides.map((_, n) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', 'Go to slide ' + (n + 1));
        dot.addEventListener('click', () => { show(n); restart(); });
        dotsWrap && dotsWrap.appendChild(dot);
        return dot;
    });

    // Show slide n: clear the old active flags, wrap the index so it loops, set
    // the new ones. Wrapping with (% length) lets prev/next cycle endlessly.
    function show(n) {
        slides[index].classList.remove('is-active');
        dots[index] && dots[index].classList.remove('is-active');

        index = (n + slides.length) % slides.length;

        slides[index].classList.add('is-active');
        dots[index] && dots[index].classList.add('is-active');
    }

    root.querySelector('.slider-prev')?.addEventListener('click', () => { show(index - 1); restart(); });
    root.querySelector('.slider-next')?.addEventListener('click', () => { show(index + 1); restart(); });

    // Autoplay: only if the markup opted in via data-autoplay="<ms>".
    const delay = parseInt(root.dataset.autoplay, 10) || 0;
    let timer = null;
    function restart() {
        if (!delay) return;            // no autoplay requested → do nothing
        clearInterval(timer);          // reset the clock after manual nav so the
        timer = setInterval(() => show(index + 1), delay); // user gets a full beat
    }

    // Pause on hover so a reader isn't yanked to the next slide mid-sentence.
    root.addEventListener('mouseenter', () => clearInterval(timer));
    root.addEventListener('mouseleave', restart);

    show(index);   // paint the initial state (also lights the first dot)
    restart();     // kick off autoplay if enabled
}

// Initialise every slider on the page.
document.querySelectorAll('.slider').forEach(initSlider);

/* ----------------------------------------------------------------------------
   Mobile hamburger: toggle the nav open/closed below 992px. The CSS hides the
   menu by default at small widths and reveals it when `.is-open` is present.
   -------------------------------------------------------------------------- */
const navToggle = document.querySelector('.nav-toggle');
// Match either markup: the raw version uses `.header .menu`, the Tailwind
// version names the same list `.nav-menu`. One selector covers both.
const menu = document.querySelector('.nav-menu, .header .menu');
if (navToggle && menu) {
    navToggle.addEventListener('click', () => {
        const open = menu.classList.toggle('is-open');
        navToggle.classList.toggle('is-open', open);
        navToggle.setAttribute('aria-expanded', String(open));
    });

    // Tapping any link closes the menu again (expected on single-page nav).
    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            menu.classList.remove('is-open');
            navToggle.classList.remove('is-open');
            navToggle.setAttribute('aria-expanded', 'false');
        });
    });
}
