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

// Inquiry form — composes the inquiry and opens LINE, WhatsApp or the email app.
// Works on static hosting (GitHub Pages) with no backend.
const LINE_CHAT_URL = 'https://line.me/ti/p/himmuinfinity';   // personal account (Option 1)
// const LINE_OA_ID = '@yourofficialid';                     // Official Account (Option 2)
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
        const plain = lines.join('\n');
        const text = encodeURIComponent(plain);
        const via = e.submitter && e.submitter.dataset.via;
        if (via === 'line') {
            // ── OPTION 1 (active): personal LINE account ─────────────────
            // LINE can't pre-fill messages for personal accounts, so we copy
            // the inquiry to the clipboard, then open the chat for pasting.
            const notice = document.getElementById('lineNotice');
            const show = (html) => { if (notice) { notice.innerHTML = html; notice.classList.remove('hidden'); } };
            const chatLink = `<a href="${LINE_CHAT_URL}" target="_blank" rel="noopener" class="underline font-semibold">LINE</a>`;
            const copied = navigator.clipboard ? navigator.clipboard.writeText(plain) : Promise.reject();
            copied.then(
                () => show(`✓ お問い合わせ内容をコピーしました。LINEのトークに貼り付けて送信してください。<br>✓ Inquiry copied. Paste it into the ${chatLink} chat and send.`),
                () => show(`LINEで以下の内容を送信してください / Please send this in ${chatLink}:<br><textarea readonly rows="6" class="mt-2 w-full border border-green-200 p-2 text-gray-800" onclick="this.select()">${plain.replace(/</g, '&lt;')}</textarea>`)
            );
            window.open(LINE_CHAT_URL, '_blank', 'noopener');

            // ── OPTION 2 (for later): LINE Official Account ──────────────
            // Once you have an Official Account, set LINE_OA_ID above (e.g. '@divinedest'),
            // then delete the Option 1 block above and uncomment the line below.
            // The message then arrives already typed in the chat, like WhatsApp.
            // window.open(`https://line.me/R/oaMessage/${encodeURIComponent(LINE_OA_ID)}/?${text}`, '_blank', 'noopener');
        } else if (via === 'email') {
            const subject = encodeURIComponent(`Tour inquiry: ${d.get('tour')}`);
            window.location.href = `mailto:${INQUIRY_EMAIL}?subject=${subject}&body=${text}`;
        } else {
            window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank', 'noopener');
        }
    });
}
