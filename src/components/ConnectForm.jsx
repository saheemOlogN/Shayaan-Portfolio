import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';
import { X, ArrowUpRight } from 'lucide-react';

export function MotionCursor({ target }) {
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const smoothX = useSpring(x, { stiffness: 550, damping: 42, mass: .65 });
  const smoothY = useSpring(y, { stiffness: 550, damping: 42, mass: .65 });
  const [visible, setVisible] = useState(false), [interactive, setInteractive] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    const media = matchMedia('(hover: hover) and (pointer: fine)');
    let placed = false;
    const hide = () => { setVisible(false); placed = false; document.documentElement.classList.remove('motion-cursor-active'); };
    const move = event => {
      if (!media.matches || event.pointerType !== 'mouse' || reduced || event.target.closest('input,textarea,[contenteditable="true"]')) { hide(); return; }
      x.set(event.clientX); y.set(event.clientY);
      if (!placed) { smoothX.jump(event.clientX); smoothY.jump(event.clientY); placed = true; }
      setInteractive(!!event.target.closest('a,button,input,textarea,[role="option"]'));
      setVisible(true); document.documentElement.classList.add('motion-cursor-active');
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('blur', hide);
    document.documentElement.addEventListener('pointerleave', hide);
    media.addEventListener('change', hide);
    return () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('blur', hide);
      document.documentElement.removeEventListener('pointerleave', hide); media.removeEventListener('change', hide); hide();
    };
  }, [x, y, smoothX, smoothY, reduced, target]);
  return createPortal(<motion.div className="motion-cursor" aria-hidden="true"
    style={{ x: smoothX, y: smoothY }}
    animate={{ opacity: visible ? 1 : 0, scale: interactive ? 2.2 : 1 }}
    transition={{ duration: reduced ? 0 : .18 }}/>, target || document.body);
}
export function ConnectForm({ open, onClose, dialogRef }) {
  const reduced = useReducedMotion();
  const [error, setError] = useState('');
  useEffect(() => {
    const dialog = dialogRef.current;
    let timer;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) timer = setTimeout(() => dialog.close(), reduced ? 0 : 220);
    return () => clearTimeout(timer);
  }, [open, dialogRef, reduced]);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setError('');
    return () => { document.body.style.overflow = previous; };
  }, [open]);
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') || '').trim();
    const message = String(data.get('message') || '').trim();
    if (!name || !message) {
      setError('Please enter your name and a short message.');
      event.currentTarget.elements.namedItem(!name ? 'name' : 'message').focus();
      return;
    }
    const text = 'Hi Shayaan, I’m ' + name + '.\n\n' + message;
    window.location.assign('https://wa.me/919136598643?text=' + encodeURIComponent(text));
  }
  return <dialog ref={dialogRef} className="connect-dialog" data-closing={!open || undefined} aria-labelledby="connect-title"
    onCancel={event => { event.preventDefault(); onClose(); }} onClose={onClose}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <motion.div className="connect-panel" initial={false} animate={{ opacity: open ? 1 : 0, y: open ? 0 : 12, scale: open ? 1 : .98 }} transition={{ duration: reduced ? 0 : .22, ease: [.22, 1, .36, 1] }}>
      <button type="button" className="dialog-close" aria-label="Close contact form" onClick={onClose}><X size={20}/></button>
      <h2 id="connect-title">Let’s connect</h2>
      <p>Tell me a little about yourself and what you have in mind.</p>
      <form onSubmit={submit}>
        <label htmlFor="connect-name">Your name</label>
        <input id="connect-name" name="name" autoComplete="name" placeholder="Name" required maxLength={80}/>
        <label htmlFor="connect-message">What would you like to discuss?</label>
        <textarea id="connect-message" name="message" placeholder="A short introduction or idea…" required maxLength={1000} rows={4}/>
        {error && <p className="form-error" role="alert">{error}</p>}
        <p className="form-note">Opens WhatsApp with your message ready. Press Send there to deliver it.</p>
        <button className="button whatsapp-button" type="submit">Continue to WhatsApp <ArrowUpRight size={18}/></button>
      </form>
    </motion.div>
  </dialog>;
}
