import React, { useState, useEffect } from 'react';
import qrcode from 'qrcode-generator';
import { X, Volume2, Square, Copy, Check } from 'lucide-react';
import { PROGRAMS, vietqr, money } from './data';

export const btn = 'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed';
export const primary = btn + ' bg-sky-700 text-white hover:bg-sky-800';
export const ghost = btn + ' border border-sky-200 bg-white text-sky-800 hover:bg-sky-50';
export const input = 'w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800';

export const Card = ({ title, action, children, className = '' }) => (
  <section className={'min-w-0 rounded-2xl border border-sky-100 bg-white p-4 sm:p-5 ' + className}>
    {(title || action) && <header className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-base font-bold text-slate-900">{title}</h2>{action}</header>}
    {children}
  </section>
);
export const Tag = ({ p }) => <span className={'whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold ' + PROGRAMS[p].tag}>{p}</span>;
const ST = { paid: ['Đã đóng', 'bg-emerald-100 text-emerald-800'], soon: ['Sắp đến hạn', 'bg-amber-100 text-amber-800'], overdue: ['Quá hạn', 'bg-rose-100 text-rose-800'], none: ['Chưa phát sinh', 'bg-slate-100 text-slate-600'] };
export const Status = ({ s }) => <span className={'whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ' + ST[s][1]}>{ST[s][0]}</span>;
export const Field = ({ label, children }) => <label className="block min-w-0 text-sm"><span className="mb-1 block font-medium text-slate-600">{label}</span>{children}</label>;
export const Table = ({ head, children }) => (
  <div className="overflow-x-auto"><table className="w-full text-left text-sm">
    <thead><tr className="border-b border-sky-100 text-xs text-slate-500">{head.map((h) => <th key={h} className="whitespace-nowrap px-2 py-2 font-semibold">{h}</th>)}</tr></thead>
    <tbody className="divide-y divide-sky-50">{children}</tbody>
  </table></div>
);
export const Bar = ({ value, max }) => <div className="h-2.5 overflow-hidden rounded-full bg-sky-100"><div className="h-full rounded-full bg-sky-500 transition-all" style={{ width: Math.min(100, max ? (value / max) * 100 : 0) + '%' }} /></div>;
export const Empty = ({ children }) => <p className="rounded-xl bg-sky-50 p-4 text-sm text-slate-600">{children}</p>;

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => { const f = (e) => e.key === 'Escape' && onClose(); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [onClose]);
  return (
    <div className="modal-back !m-0 fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-3 sm:p-8">
      <div role="dialog" aria-modal="true" aria-label={title} className={'modal-box w-full rounded-2xl bg-white shadow-xl ' + (wide ? 'max-w-3xl' : 'max-w-lg')}>
        <div className="no-print flex items-center justify-between border-b border-sky-100 px-5 py-3"><h3 className="font-display font-bold">{title}</h3><button className={ghost + ' !px-2'} onClick={onClose} aria-label="Đóng"><X size={16} /></button></div>
        <div className="p-4 sm:p-5">{children}</div>
      </div>
    </div>
  );
}

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
export function speak(text, rate = 0.9) {
  if (!canSpeak) return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US'; u.rate = rate;
  const v = speechSynthesis.getVoices().find((x) => x.lang.startsWith('en'));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
  return true;
}
export const Listen = ({ text, label = 'Nghe' }) => !canSpeak ? <span className="text-xs text-slate-500">Trình duyệt này không hỗ trợ đọc phát âm.</span> : (
  <span className="inline-flex gap-1"><button type="button" className={ghost} onClick={() => speak(text)}><Volume2 size={15} />{label}</button><button type="button" className={ghost + ' !px-2'} onClick={() => speechSynthesis.cancel()} aria-label="Dừng"><Square size={13} /></button></span>
);

export function CopyBtn({ text, label = 'Sao chép', onCopied }) {
  const [state, set] = useState('');
  const go = () => navigator.clipboard?.writeText(text).then(() => { set('ok'); onCopied?.(); }, () => set('fail')) ?? set('fail');
  return <span className="inline-flex flex-wrap items-center gap-2"><button type="button" className={ghost} onClick={go}>{state === 'ok' ? <Check size={15} /> : <Copy size={15} />}{state === 'ok' ? 'Đã sao chép' : label}</button>{state === 'fail' && <span className="text-xs text-rose-700">Không sao chép được, hãy bôi đen nội dung để chép.</span>}</span>;
}

export function qrSvg(text) { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); }
export function PayQR({ bank, amount, memo }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="w-36 shrink-0 rounded-xl border border-sky-100 bg-white" dangerouslySetInnerHTML={{ __html: qrSvg(vietqr(bank, amount, memo)) }} />
      <div className="min-w-0 text-sm leading-6">
        <p><b>{bank.name}</b> · STK <b className="select-all">{bank.account}</b></p>
        <p className="break-words">Chủ TK: {bank.holder}</p>
        <p>Số tiền: <b>{money(amount)}</b></p>
        <p>Nội dung: <b className="select-all">{memo}</b></p>
        {bank.account === '0000000000' && <p className="mt-1 text-xs font-semibold text-rose-700">Tài khoản mẫu, chưa dùng để thanh toán thật.</p>}
      </div>
    </div>
  );
}
