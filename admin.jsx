import React, { useState } from 'react';
import { LayoutDashboard, Users, CalendarDays, ListChecks, BellRing, Library, FilePlus2, ClipboardCheck, Wallet, Plus, Trash2, ExternalLink, FileText, ChevronLeft, ChevronRight, Send, Mail } from 'lucide-react';
import { Card, Tag, Status, Field, Table, Bar, Empty, Modal, Listen, CopyBtn, PayQR, btn, primary, ghost, input } from './ui';
import Invoice from './invoice';
import { PROGRAMS, TEMPLATES, DOW, TODAY, MONTH, pad, money, dmy, dow, monthDates, tuition, memoFor } from './data';

export const ClassSelect = ({ db, value, onChange }) => <select className={input + ' !w-auto max-w-full'} value={value} onChange={(e) => onChange(e.target.value)} aria-label="Chọn lớp">{db.classes.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}</select>;
const safeUrl = (u) => /^(https?:|blob:|data:)/.test(u || '');
const Ext = ({ href, children }) => safeUrl(href) ? <a className={ghost} href={href} target="_blank" rel="noreferrer"><ExternalLink size={14} />{children}</a> : null;
const nextNo = (list) => Math.max(0, ...list.map((x) => Number(x.code.split('-').pop()))) + 1;

const STEPS = [['prep', 'Soạn bài'], ['doc', 'Cập nhật tài liệu'], ['hw', 'Giao bài tập'], ['grade', 'Chấm điểm'], ['review', 'Viết nhận xét']];
const STATE = [['Chưa làm', 'bg-slate-100 text-slate-600'], ['Đang làm', 'bg-amber-100 text-amber-800'], ['Hoàn thành', 'bg-emerald-100 text-emerald-800']];
export function Progress({ db, set }) {
  const [cid, setCid] = useState(db.classes[0].id);
  const c = db.classes.find((x) => x.id === cid);
  const dates = monthDates(MONTH, c.days);
  const val = (d, k) => db.tasks[`${cid}|${d}|${k}`] ?? (d < TODAY ? 2 : d === TODAY && k === 'prep' ? 2 : 0);
  const done = dates.reduce((a, d) => a + STEPS.filter(([k]) => val(d, k) === 2).length, 0);
  return (<Card title="Tiến độ giáo viên và quản lý lớp" action={<ClassSelect db={db} value={cid} onChange={setCid} />}>
    <p className="mb-1 text-sm">{c.teacher}: hoàn thành <b>{done}/{dates.length * 5}</b> đầu việc tháng 12</p><Bar value={done} max={dates.length * 5} />
    <p className="my-2 text-xs text-slate-500">Bấm vào ô để đổi trạng thái.</p>
    <Table head={['Buổi học', ...STEPS.map((s) => s[1])]}>{dates.map((d) => <tr key={d} className={d === TODAY ? 'bg-sky-50' : ''}><td className="whitespace-nowrap px-2 py-2 font-semibold">{DOW[dow(d)]} {dmy(d).slice(0, 5)}</td>
      {STEPS.map(([k, l]) => { const v = val(d, k); return <td key={k} className="px-1 py-1"><button aria-label={`${l} ${dmy(d)}`} className={'whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold ' + STATE[v][1]} onClick={() => set((x) => ({ ...x, tasks: { ...x.tasks, [`${cid}|${d}|${k}`]: (v + 1) % 3 } }))}>{STATE[v][0]}</button></td>; })}</tr>)}</Table>
  </Card>);
}

export function Notify({ db, set }) {
  const [tid, setTid] = useState('t1');
  const [sid, setSid] = useState(db.students[0].id);
  const tpl = db.templates.find((t) => t.id === tid);
  const s = db.students.find((x) => x.id === sid) || db.students[0];
  const t = tuition(db, s), c = t.c;
  const next = Array.from({ length: 14 }, (_, i) => new Date(Date.parse(TODAY) + i * 864e5).toISOString().slice(0, 10)).find((d) => c.days.includes(dow(d))) || TODAY;
  const hw = db.assignments.filter((a) => a.classId === c.id).slice(-1)[0];
  const last = t.dates.filter((d) => db.notes[`${s.id}|${d}`]).slice(-1)[0];
  const mark = { present: 'Có mặt', absent: 'Vắng không phép', excused: 'Vắng có phép' }[db.attendance[`${s.id}|${TODAY}`]] || 'Chưa điểm danh';
  const vars = { phuhuynh: s.parent === 'Học viên tự đóng' ? s.name : s.parent, hocvien: s.name, mahv: s.code, lop: c.name, ngay: dmy(next), homnay: dmy(TODAY), gio: c.time, phong: c.room, link: c.meet || '(chưa có link)', drive: c.drive || '(chưa có link)', baitap: hw?.title || 'chưa có', han: dmy(hw?.due) || 'chưa có', diemdanh: mark, nhanxet: last ? db.notes[`${s.id}|${last}`] : 'Chưa có nhận xét.', conno: money(t.due), handong: dmy(s.dueDate), noidung: memoFor(s) };
  const text = tpl.body.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
  const log = (channel) => set((d) => ({ ...d, sent: [{ id: Date.now(), channel, title: tpl.title, to: s.name }, ...d.sent].slice(0, 20) }));
  const mailto = `mailto:${s.email}?subject=${encodeURIComponent('D.English - ' + tpl.title)}&body=${encodeURIComponent(text)}`;
  return (<div className="grid gap-4 lg:grid-cols-5">
    <Card className="lg:col-span-2" title="Việc cần nhắc hôm nay">
      <ul className="space-y-2 text-sm">
        {db.classes.filter((x) => x.days.includes(dow(TODAY))).map((x) => <li key={x.id} className="rounded-lg bg-sky-50 p-2">Nhắc lịch lớp <b>{x.code}</b> lúc {x.time.slice(0, 5)}</li>)}
        {db.students.filter((x) => tuition(db, x).status === 'overdue').map((x) => <li key={x.id}><button className="w-full rounded-lg bg-rose-50 p-2 text-left text-rose-800" onClick={() => { setSid(x.id); setTid('t5'); }}>Nhắc học phí quá hạn: <b>{x.name}</b></button></li>)}
      </ul>
      <h3 className="mb-1 mt-4 text-sm font-bold">Nhật ký đã soạn</h3>
      {db.sent.length ? <ul className="text-sm text-slate-600">{db.sent.map((x) => <li key={x.id}>{x.channel}: {x.title} → {x.to}</li>)}</ul> : <p className="text-sm text-slate-500">Chưa soạn tin nào.</p>}
    </Card>
    <Card className="lg:col-span-3" title="Soạn từ mẫu">
      {['Trước buổi học', 'Trong buổi học', 'Sau buổi học'].map((ph) => <div key={ph} className="mb-2 flex flex-wrap items-center gap-2"><span className="w-28 text-xs font-bold text-slate-500">{ph}</span>{db.templates.filter((x) => x.phase === ph).map((x) => <button key={x.id} className={x.id === tid ? primary : ghost} onClick={() => setTid(x.id)}>{x.title}</button>)}</div>)}
      <div className="mt-3 space-y-3">
        <Field label="Người nhận"><select className={input} value={sid} onChange={(e) => setSid(e.target.value)}>{db.students.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.code})</option>)}</select></Field>
        <Field label="Mẫu tin (sửa được, giữ nguyên các biến trong ngoặc { })"><textarea rows={4} className={input} value={tpl.body} onChange={(e) => set((d) => ({ ...d, templates: d.templates.map((x) => x.id === tid ? { ...x, body: e.target.value } : x) }))} /></Field>
        <div className="whitespace-pre-wrap break-words rounded-xl bg-sky-50 p-3 text-sm">{text}</div>
        <p className="text-xs text-slate-500">Zalo: bấm sao chép, mở Zalo rồi dán vào khung chat với {s.phone}. Email: {s.email}. Ứng dụng chỉ soạn tin, bạn là người bấm gửi.</p>
        <div className="flex flex-wrap gap-2">
          <CopyBtn text={text} label="Sao chép để gửi Zalo" onCopied={() => log('Zalo')} />
          <a className={ghost} href="https://chat.zalo.me" target="_blank" rel="noreferrer"><Send size={14} />Mở Zalo</a>
          <a className={ghost} href={mailto} target="_blank" rel="noreferrer" onClick={() => log('Email')}><Mail size={14} />Soạn email</a>
        </div>
      </div>
    </Card>
  </div>);
}

export function LibraryItem({ it, onDelete }) {
  return (<div className="flex min-w-0 flex-col gap-2 rounded-xl border border-sky-100 p-3">
    <div className="flex items-center justify-between gap-2"><span className="rounded-md bg-sky-100 px-2 py-0.5 text-xs font-bold text-sky-800">{it.type}</span><Tag p={it.program} /></div>
    <p className="break-words font-semibold">{it.title}</p><p className="text-xs text-slate-500">{it.note}</p>
    <div className="mt-auto flex flex-wrap items-center gap-2">
      {it.say && <Listen text={it.say} />}
      {it.url && it.type === 'Audio' && /^(blob|data):/.test(it.url) && <audio controls src={it.url} className="w-full" />}
      {it.url && it.type === 'Video' && /^(blob|data):/.test(it.url) && <video controls src={it.url} className="w-full rounded-lg" />}
      <Ext href={it.url.startsWith('http') ? it.url : ''}>Mở liên kết</Ext>
      {it.url && it.type !== 'Audio' && it.type !== 'Video' && /^blob:/.test(it.url) && <Ext href={it.url}>Mở tệp</Ext>}
      {!it.url && !it.say && <span className="text-xs text-slate-400">Mục mẫu, chưa đính kèm tệp</span>}
      {onDelete && <button className={ghost + ' !px-2'} onClick={onDelete} aria-label={'Xóa ' + it.title}><Trash2 size={14} /></button>}
    </div>
  </div>);
}

export function LibraryTab({ db, set }) {
  const blank = { program: 'IELTS', type: 'PDF', title: '', url: '' };
  const [f, setF] = useState(blank);
  const [filter, setFilter] = useState('ALL');
  const [key, setKey] = useState(0);
  const add = (e) => { e.preventDefault(); set((d) => ({ ...d, library: [{ ...f, id: 'l' + Date.now(), say: '', note: f.url.startsWith('blob:') ? 'Tệp tải lên, chỉ giữ đến khi tải lại trang' : 'Thêm ngày ' + dmy(TODAY) }, ...d.library] })); setF(blank); setKey(key + 1); };
  const file = (e) => { const x = e.target.files[0]; if (x) setF({ ...f, title: f.title || x.name, url: URL.createObjectURL(x), type: x.type.startsWith('audio') ? 'Audio' : x.type.startsWith('video') ? 'Video' : x.type === 'application/pdf' ? 'PDF' : 'Tài liệu' }); };
  return (<div className="space-y-4">
    <Card title="Thêm học liệu"><form onSubmit={add} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Field label="Chương trình"><select className={input} value={f.program} onChange={(e) => setF({ ...f, program: e.target.value })}>{Object.entries(PROGRAMS).map(([k, p]) => <option key={k} value={k}>{p.name}</option>)}</select></Field>
      <Field label="Loại"><select className={input} value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>{['Video', 'Audio', 'PDF', 'Tài liệu'].map((t) => <option key={t}>{t}</option>)}</select></Field>
      <Field label="Tiêu đề"><input required className={input} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
      <Field label="Link Google Drive / YouTube"><input className={input} placeholder="https://" value={f.url.startsWith('blob:') ? '' : f.url} onChange={(e) => setF({ ...f, url: e.target.value })} /></Field>
      <Field label="Hoặc tải tệp lên"><input key={key} type="file" className="w-full text-sm" onChange={file} /></Field>
      <button className={primary + ' self-end'}><Plus size={15} />Thêm vào kho</button>
    </form></Card>
    <div className="flex flex-wrap gap-2">{['ALL', ...Object.keys(PROGRAMS)].map((p) => <button key={p} className={filter === p ? primary : ghost} onClick={() => setFilter(p)}>{p === 'ALL' ? 'Tất cả' : p}</button>)}</div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{db.library.filter((l) => filter === 'ALL' || l.program === filter).map((it) => <LibraryItem key={it.id} it={it} onDelete={() => set((d) => ({ ...d, library: d.library.filter((x) => x.id !== it.id) }))} />)}</div>
  </div>);
}

export function Builder({ db, set }) {
  const q0 = () => ({ type: 'mc', q: '', options: ['', '', '', ''], answer: 0 });
  const blank = () => ({ classId: db.classes[0].id, title: '', due: '2026-12-24', minutes: 15, listenText: '', audio: '', questions: [q0()] });
  const [f, setF] = useState(blank);
  const [key, setKey] = useState(0);
  const [msg, setMsg] = useState('');
  const upQ = (i, p) => setF({ ...f, questions: f.questions.map((q, j) => j === i ? { ...q, ...p } : q) });
  const audio = (e) => { const x = e.target.files[0]; if (!x) return; const r = new FileReader(); r.onload = () => setF((o) => ({ ...o, audio: r.result })); r.readAsDataURL(x); };
  const publish = (e) => { e.preventDefault(); set((d) => ({ ...d, assignments: [...d.assignments, { ...f, id: 'a' + Date.now() }] })); setMsg(`Đã giao "${f.title}" lên cổng học viên.`); setF(blank()); setKey(key + 1); };
  return (<div>
    <Card title="Tạo đề nhanh"><form onSubmit={publish} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Giao cho lớp"><select className={input} value={f.classId} onChange={(e) => setF({ ...f, classId: e.target.value })}>{db.classes.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}</select></Field>
        <Field label="Tên bài"><input required className={input} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field label="Hạn nộp"><input type="date" required className={input} value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} /></Field>
        <Field label="Thời lượng (phút)"><input type="number" min="1" className={input} value={f.minutes} onChange={(e) => setF({ ...f, minutes: Number(e.target.value) })} /></Field>
      </div>
      <Field label="Tệp nghe (mp3, wav)"><input key={key} type="file" accept="audio/*" className="w-full text-sm" onChange={audio} /></Field>
      {f.audio && <audio controls src={f.audio} className="w-full" />}
      <Field label="Hoặc nhập lời thoại để trình duyệt đọc"><textarea rows={2} className={input} value={f.listenText} onChange={(e) => setF({ ...f, listenText: e.target.value })} /></Field>
      {f.questions.map((q, i) => <fieldset key={i} className="space-y-2 rounded-xl bg-sky-50 p-3">
        <div className="flex items-center justify-between"><legend className="text-sm font-bold">Câu {i + 1} · {q.type === 'mc' ? 'Trắc nghiệm' : 'Tự luận'}</legend>{f.questions.length > 1 && <button type="button" className={ghost + ' !px-2'} aria-label="Xóa câu" onClick={() => setF({ ...f, questions: f.questions.filter((_, j) => j !== i) })}><Trash2 size={13} /></button>}</div>
        <input required className={input} placeholder="Nội dung câu hỏi" value={q.q} onChange={(e) => upQ(i, { q: e.target.value })} />
        {q.type === 'mc' && q.options.map((o, k) => <label key={k} className="flex items-center gap-2"><input type="radio" name={'ans' + i} checked={q.answer === k} onChange={() => upQ(i, { answer: k })} aria-label="Đáp án đúng" /><input required className={input} placeholder={'Lựa chọn ' + 'ABCD'[k]} value={o} onChange={(e) => upQ(i, { options: q.options.map((v, j) => j === k ? e.target.value : v) })} /></label>)}
      </fieldset>)}
      <div className="flex flex-wrap gap-2"><button type="button" className={ghost} onClick={() => setF({ ...f, questions: [...f.questions, q0()] })}><Plus size={14} />Trắc nghiệm</button><button type="button" className={ghost} onClick={() => setF({ ...f, questions: [...f.questions, { type: 'essay', q: '' }] })}><Plus size={14} />Tự luận</button><button className={primary}>Giao bài</button></div>
      {msg && <p className="text-sm font-semibold text-emerald-700">{msg}</p>}
    </form></Card>
  </div>);
}

