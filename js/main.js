// Mobile menu toggle
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
if (menuBtn && mobileMenu) {
    const setOpen = (open) => {
        mobileMenu.classList.toggle('hidden', !open);
        menuBtn.setAttribute('aria-expanded', String(open));
    };
    menuBtn.addEventListener('click', () => setOpen(mobileMenu.classList.contains('hidden')));
    mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
}

// Tile image rotation — finds every element with id "<prefix>-img<n>" automatically,
// so new tiles/tours need no edits here. Paused for users who prefer reduced motion
// and while the tab is hidden.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion) {
    const groups = {};
    document.querySelectorAll('[id*="-img"]').forEach(el => {
        const m = el.id.match(/^(.+)-img(\d+)$/);
        if (m) (groups[m[1]] = groups[m[1]] || []).push(el);
    });
    Object.values(groups).forEach(els => {
        if (els.length < 2) return;
        els.sort((a, b) => parseInt(a.id.split('-img')[1]) - parseInt(b.id.split('-img')[1]));
        let current = 0;
        setInterval(() => {
            if (document.hidden) return;
            els[current].classList.add('hidden-img');
            current = (current + 1) % els.length;
            els[current].classList.remove('hidden-img');
        }, 4000);
    });
}

// Inquiry form — composes the inquiry and opens WhatsApp or the email app.
// Works on static hosting (GitHub Pages) with no backend.
const WHATSAPP_NUMBER = '917703870990';
const INQUIRY_EMAIL = 'hello.divinedestinations@gmail.com';
const form = document.getElementById('inquiryForm');
if (form) {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!form.reportValidity()) return;
        const d = new FormData(form);
        const lines = [
            'New inquiry — Divine Destinations',
            `Name: ${d.get('name')}`,
            `Email: ${d.get('email')}`,
            `Journey: ${d.get('tour')}`,
            `Travel date: ${d.get('date') || '—'}`,
            `Travellers: ${d.get('pax') || '—'}`,
            `Message: ${d.get('message') || '—'}`
        ];
        const text = encodeURIComponent(lines.join('\n'));
        const via = e.submitter && e.submitter.dataset.via;
        if (via === 'email') {
            const subject = encodeURIComponent(`Tour inquiry: ${d.get('tour')}`);
            window.location.href = `mailto:${INQUIRY_EMAIL}?subject=${subject}&body=${text}`;
        } else {
            window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank', 'noopener');
        }
    });
}
