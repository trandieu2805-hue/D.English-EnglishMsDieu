import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, UserCheck, EyeOff, Eye, CalendarPlus, CheckCircle2, Video } from 'lucide-react';
import { Card, Modal, Field, Empty, Bar, Tag, Table, btn, primary, ghost, input } from './ui';
import { PROGRAMS, DOW, TODAY, MONTH, pad, money, dmy, dow, monthDates, tuition } from './data';

export const Tabs = ({ items, value, onChange }) => (
  <div className="flex max-w-full gap-1 overflow-x-auto rounded-xl bg-sky-100/70 p-1">
    {items.map(([k, l, n]) => <button key={k} aria-pressed={value === k} onClick={() => onChange(k)} className={'shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold ' + (value === k ? 'bg-white text-sky-900 shadow-sm' : 'text-slate-600')}>{l}{n !== undefined && <span className="ml-1.5 text-xs text-slate-500">{n}</span>}</button>)}
  </div>
);
export const Blank = ({ icon: I = CheckCircle2, title, children, action }) => (
  <div className="rounded-2xl border border-dashed border-sky-200 bg-white px-4 py-10 text-center">
    <I size={34} className="mx-auto mb-3 text-sky-500" /><p className="font-display font-bold">{title}</p>
    {children && <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{children}</p>}{action && <div className="mt-4">{action}</div>}
  </div>
);
const addDays = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const mins = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const span = (c) => c.time.split(' - ').map(mins);
const COLOR = { GS: 'bg-sky-100 border-sky-500 text-sky-900', MG: 'bg-amber-100 border-amber-500 text-amber-900', IELTS: 'bg-indigo-100 border-indigo-500 text-indigo-900', GT: 'bg-emerald-100 border-emerald-500 text-emerald-900', KIDS: 'bg-rose-100 border-rose-500 text-rose-900', KG: 'bg-violet-100 border-violet-500 text-violet-900' };

export function WeekCalendar({ db, set, classes, go }) {
  const [view, setView] = useState('week');
  const [anchor, setAnchor] = useState(TODAY);
  const [hide, setHide] = useState(false);
  const [mine, setMine] = useState(false);
  const [sel, setSel] = useState(null);
  const [auto, setAuto] = useState(false);
  const list = classes.filter((c) => c.status === 'Đang diễn ra' && (!mine || c.teacher.includes(db.settings.brand.founder)));
  const off = (c, d) => db.cancelled[`${c.id}|${d}`];
  const on = (d) => list.filter((c) => c.days.includes(dow(d)) && !(hide && off(c, d))).sort((a, b) => a.time.localeCompare(b.time));
  const monday = addDays(anchor, -((dow(anchor) + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const month = anchor.slice(0, 7), [y, m] = month.split('-').map(Number);
  const move = (n) => { if (view === 'week') return setAnchor(addDays(anchor, n * 7)); const d = new Date(y, m - 1 + n, 1); setAnchor(`${d.getFullYear()}-${pad(d.getMonth() + 1, 2)}-01`); };
  const H = 52, START = 8 * 60;
  // Xếp các lớp trùng giờ thành nhiều cột.
  const layout = (d) => { const ends = []; const items = on(d).map((c) => { const [a, b] = span(c); let col = ends.findIndex((e) => e <= a); if (col < 0) col = ends.length; ends[col] = b; return { c, a, b, col }; }); return { items, cols: ends.length || 1 }; };
  return (<div className="space-y-3">
    <Card>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button className={ghost + ' !px-2'} onClick={() => move(-1)} aria-label="Trước"><ChevronLeft size={16} /></button>
        <button className={ghost + ' !px-2'} onClick={() => move(1)} aria-label="Sau"><ChevronRight size={16} /></button>
        <button className={ghost} onClick={() => setAnchor(TODAY)}>Hôm nay</button>
        <h2 className="mr-auto font-display text-lg font-extrabold text-sky-900">{view === 'week' ? `${dmy(week[0]).slice(0, 5)} đến ${dmy(week[6])}` : `Tháng ${m}/${y}`}</h2>
        <Tabs items={[['month', 'Tháng'], ['week', 'Tuần']]} value={view} onChange={setView} />
        <button className={ghost} aria-pressed={hide} onClick={() => setHide(!hide)}>{hide ? <Eye size={15} /> : <EyeOff size={15} />}{hide ? 'Hiện buổi đã hủy' : 'Ẩn buổi đã hủy'}</button>
        {set && <>
          <button className={ghost} aria-pressed={mine} onClick={() => setMine(!mine)}>{mine ? 'Đang xem: khóa của tôi' : 'Khóa của tôi'}</button>
          <button className={ghost} onClick={() => setAuto(true)}><CalendarPlus size={15} />Tự động xếp lịch</button>
          <button className={primary} onClick={() => go('attendance')}><UserCheck size={15} />Điểm danh</button>
        </>}
      </div>
      <div className="overflow-x-auto">
        {view === 'week' ? <div className="grid min-w-[760px] grid-cols-[48px_repeat(7,1fr)] border-l border-t border-sky-100">
          <div className="border-b border-r border-sky-100" />
          {week.map((d) => <div key={d} className="border-b border-r border-sky-100 py-2 text-center"><p className="text-xs font-bold text-slate-500">{dow(d) ? 'THỨ ' + (dow(d) + 1) : 'CN'}</p><p className={'mx-auto my-1 flex h-8 w-8 items-center justify-center rounded-full font-display text-lg font-bold ' + (d === TODAY ? 'bg-sky-700 text-white' : '')}>{Number(d.slice(8))}</p><p className="text-[11px] text-slate-500">{on(d).filter((c) => !off(c, d)).length} buổi</p></div>)}
          <div className="relative border-r border-sky-100" style={{ height: 14 * H }}>{Array.from({ length: 14 }, (_, i) => <span key={i} className="absolute right-1 text-[11px] text-slate-500" style={{ top: i * H + 2 }}>{pad(8 + i, 2)}:00</span>)}</div>
          {week.map((d) => { const { items, cols } = layout(d); return <div key={d} className={'relative border-r border-sky-100 ' + (d === TODAY ? 'bg-sky-50' : '')} style={{ height: 14 * H, backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 ${H - 1}px, #e0f2fe ${H - 1}px ${H}px)` }}>
            {items.map(({ c, a, b, col }) => <button key={c.id} onClick={() => setSel({ c, d })} className={'absolute overflow-hidden rounded-md border-l-4 px-1 py-0.5 text-left text-[11px] leading-tight ' + COLOR[c.program] + (off(c, d) ? ' line-through opacity-50' : '')} style={{ top: ((a - START) / 60) * H, height: ((b - a) / 60) * H - 2, left: `${(col / cols) * 100}%`, width: `${100 / cols}%` }}><b className="block">{c.code}</b>{c.time.slice(0, 5)}<br />{c.room}</button>)}
          </div>; })}
        </div> : <div className="grid min-w-[640px] grid-cols-7 gap-1">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => <p key={d} className="text-center text-xs font-bold text-slate-500">{DOW[d]}</p>)}
          {Array.from({ length: (dow(month + '-01') + 6) % 7 }, (_, i) => <span key={i} />)}
          {monthDates(month, [0, 1, 2, 3, 4, 5, 6]).map((d) => <div key={d} className={'min-h-[90px] min-w-0 rounded-lg border p-1 ' + (d === TODAY ? 'border-sky-500 bg-sky-50' : 'border-sky-100')}><p className="text-xs font-bold">{Number(d.slice(8))}</p>{on(d).map((c) => <button key={c.id} onClick={() => setSel({ c, d })} className={'mb-0.5 block w-full truncate rounded px-1 text-left text-[11px] ' + COLOR[c.program] + (off(c, d) ? ' line-through opacity-50' : '')}>{c.time.slice(0, 5)} {c.code}</button>)}</div>)}
        </div>}
      </div>
    </Card>
    {sel && <Modal title={`${sel.c.code} · ${dmy(sel.d)}`} onClose={() => setSel(null)}>
      <p className="font-semibold">{sel.c.name}</p><p className="mb-3 text-sm text-slate-600">{sel.c.time} · {sel.c.room} · {sel.c.teacher}</p>
      <div className="flex flex-wrap gap-2">{/^https?:/.test(sel.c.meet) && <a className={ghost} href={sel.c.meet} target="_blank" rel="noreferrer"><Video size={15} />Link lớp</a>}
        {set && <><button className={primary} onClick={() => go('attendance', sel.d)}>Điểm danh</button>
          <button className={ghost} onClick={() => { const k = `${sel.c.id}|${sel.d}`; set((x) => { const n = { ...x.cancelled }; n[k] ? delete n[k] : (n[k] = true); return { ...x, cancelled: n }; }, `${off(sel.c, sel.d) ? 'Khôi phục' : 'Hủy'} buổi ${sel.c.code} ngày ${dmy(sel.d)}`); setSel(null); }}>{off(sel.c, sel.d) ? 'Khôi phục buổi học' : 'Hủy buổi học'}</button></>}
      </div>
    </Modal>}
    {auto && <AutoSchedule db={db} set={set} onClose={() => setAuto(false)} />}
  </div>);
}

function AutoSchedule({ db, set, onClose }) {
  const [id, setId] = useState(db.classes[0].id);
  const c = db.classes.find((x) => x.id === id);
  const [days, setDays] = useState(c.days);
  const slots = ['08:30 - 10:00', '10:15 - 11:45', '14:00 - 15:30', '16:00 - 17:30', '17:30 - 19:00', '19:15 - 20:45'];
  // Khung giờ không trùng phòng, không trùng giáo viên.
  const options = slots.flatMap((time) => { const [a, b] = span({ time }); const busy = db.classes.filter((o) => o.id !== id && o.status === 'Đang diễn ra' && o.days.some((d) => days.includes(d)) && span(o)[0] < b && a < span(o)[1]); if (busy.some((o) => o.teacher === c.teacher)) return []; const room = db.settings.rooms.find((r) => r === 'Online' || !busy.some((o) => o.room === r)); return room ? [{ time, room }] : []; });
  return (<Modal title="Tự động xếp lịch" onClose={onClose}>
    <div className="space-y-3">
      <Field label="Khóa học"><select className={input} value={id} onChange={(e) => { setId(e.target.value); setDays(db.classes.find((x) => x.id === e.target.value).days); }}>{db.classes.map((x) => <option key={x.id} value={x.id}>{x.code} · {x.name}</option>)}</select></Field>
      <div className="flex flex-wrap gap-3">{DOW.map((l, i) => <label key={l} className="flex items-center gap-1 text-sm"><input type="checkbox" checked={days.includes(i)} onChange={() => setDays(days.includes(i) ? days.filter((x) => x !== i) : [...days, i])} />{l}</label>)}</div>
      <p className="text-sm font-semibold">Khung giờ trống cho {c.teacher}</p>
      {days.length ? options.map((o) => <button key={o.time} className={ghost + ' w-full !justify-between'} onClick={() => { set((x) => ({ ...x, classes: x.classes.map((k) => k.id === id ? { ...k, days, ...o } : k) }), `Xếp lại lịch ${c.code}: ${o.time}, ${o.room}`); onClose(); }}><span>{o.time}</span><span>{o.room}</span></button>) : <Empty>Chọn ít nhất một ngày học.</Empty>}
    </div>
  </Modal>);
}

export function Today({ db, go }) {
  const today = db.classes.filter((c) => c.status === 'Đang diễn ra' && c.days.includes(dow(TODAY)) && !db.cancelled[`${c.id}|${TODAY}`]).sort((a, b) => a.time.localeCompare(b.time));
  const rows = db.students.map((s) => tuition(db, s));
  const todo = [
    [Object.values(db.submissions).filter((x) => x.score == null).length, 'bài đang chờ chấm', 'grading'],
    [rows.filter((t) => t.status === 'overdue').length, 'học viên quá hạn học phí', 'fees'],
    [db.requests.filter((r) => !r.done).length, 'yêu cầu trong hộp thư chờ xử lý', 'inbox'],
    [db.leads.filter((l) => l.stage === 'Mới quan tâm').length, 'lead mới cần liên hệ', 'lead'],
  ];
  const unmarked = (c) => db.students.filter((s) => s.classId === c.id && s.status === 'Đang học' && !db.attendance[`${s.id}|${TODAY}`]).length;
  return (<div className="space-y-4">
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[['Lớp đang diễn ra', db.classes.filter((c) => c.status === 'Đang diễn ra').length, 'courses'], ['Học viên đang học', db.students.filter((s) => s.status === 'Đang học').length, 'students'], ['Buổi học hôm nay', today.length, 'calendar'], ['Còn phải thu', money(rows.reduce((n, t) => n + t.due, 0)), 'fees']].map(([k, v, to]) => <button key={k} onClick={() => go(to)} className="min-w-0 rounded-2xl border border-sky-100 bg-white p-4 text-left hover:border-sky-400"><p className="text-sm text-slate-500">{k}</p><p className="mt-1 break-words font-display text-xl font-extrabold tabular-nums text-sky-900 sm:text-2xl">{v}</p></button>)}</div>
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title={`Lịch dạy hôm nay, ${dmy(TODAY)}`}>{today.map((c) => <button key={c.id} onClick={() => go('attendance', TODAY)} className="mb-2 flex w-full flex-wrap items-center justify-between gap-2 rounded-xl bg-sky-50 p-3 text-left"><span><Tag p={c.program} /> <b>{c.name}</b><span className="block text-sm text-slate-600">{c.time} · {c.room} · {c.teacher}</span></span><span className="text-xs font-semibold text-sky-800">{unmarked(c) ? `${unmarked(c)} em chưa điểm danh` : 'Đã điểm danh'}</span></button>)}{!today.length && <Empty>Hôm nay không có buổi học.</Empty>}</Card>
      <Card title="Cần xử lý">{todo.map(([n, l, to]) => <button key={l} onClick={() => go(to)} className="mb-2 flex w-full items-center gap-3 rounded-xl border border-sky-100 p-3 text-left hover:bg-sky-50"><b className="w-10 font-display text-xl text-sky-800">{n}</b><span className="text-sm">{l}</span></button>)}</Card>
    </div>
  </div>);
}

export function Report({ db, go }) {
  const [tab, setTab] = useState('all');
  const [month, setMonth] = useState(MONTH);
  const shift = (n) => { const [y, m] = month.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); setMonth(`${d.getFullYear()}-${pad(d.getMonth() + 1, 2)}`); };
  const rows = db.students.map((s) => ({ s, t: tuition(db, s) }));
  const sum = (f) => rows.reduce((n, r) => n + f(r), 0);
  const active = db.classes.filter((c) => c.status === 'Đang diễn ra');
  const flow = [['Học thử', rows.filter((r) => r.s.status === 'Học thử').length], ['Ghi danh mới', rows.filter((r) => r.s.joined === month).length], ['Đang học', rows.filter((r) => r.s.status === 'Đang học').length], ['Bảo lưu', rows.filter((r) => r.s.status === 'Bảo lưu').length], ['Nghỉ', rows.filter((r) => r.s.status === 'Nghỉ').length]];
  const overdue = rows.filter((r) => r.t.status === 'overdue');
  const low = rows.filter((r) => r.t.held >= 3 && r.t.rate < 70);
  const teachers = [...new Set(db.classes.map((c) => c.teacher))];
  return (<div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Tabs items={[['all', 'Tổng quan'], ['stu', 'Học sinh'], ['tea', 'Giáo viên'], ['sale', 'Sale'], ['money', 'Dự kiến thu']]} value={tab} onChange={setTab} />
      <div className="flex items-center gap-1"><button className={ghost + ' !px-2'} onClick={() => shift(-1)} aria-label="Tháng trước"><ChevronLeft size={15} /></button><b className="w-20 text-center text-sm">{month.split('-').reverse().join('/')}</b><button className={ghost + ' !px-2'} onClick={() => shift(1)} aria-label="Tháng sau"><ChevronRight size={15} /></button></div>
    </div>
    {month !== MONTH ? <Blank title="Chưa có số liệu cho tháng này">Dữ liệu mẫu chỉ có tháng 12/2026.</Blank> : <>
      {tab === 'all' && <>
        <Card title="Cần xử lý">{[[overdue.length, `học viên quá hạn, tổng ${money(overdue.reduce((n, r) => n + r.t.due, 0))}`, 'fees'], [low.length, 'học viên chuyên cần dưới 70%', 'students']].map(([n, l, to]) => <button key={l} onClick={() => go(to, to === 'students' ? 'attention' : 'overdue')} className="block w-full border-b border-sky-50 py-2 text-left text-sm"><b>{n}</b> {l}</button>)}</Card>
        <Card title="Dòng học sinh trong tháng" action={<span className="text-xs text-slate-500">Bấm một ô để mở danh sách</span>}><div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{flow.map(([l, n]) => <button key={l} onClick={() => go('students', l === 'Ghi danh mới' ? 'new' : l)} className="rounded-xl border border-sky-100 p-3 text-left hover:bg-sky-50"><span className="text-xs font-semibold text-sky-800">{l}</span><b className="block font-display text-2xl">{n}</b></button>)}</div></Card>
      </>}
      {tab === 'stu' && <Card title="Sĩ số và chuyên cần theo lớp"><Table head={['Lớp', 'Sĩ số', 'Chuyên cần']}>{db.classes.map((c) => { const r = rows.filter((x) => x.s.classId === c.id && x.t.held); const v = r.length ? Math.round(r.reduce((n, x) => n + x.t.rate, 0) / r.length) : 0; return <tr key={c.id}><td className="whitespace-nowrap px-2 py-2">{c.code} · {c.name}</td><td className="px-2">{db.students.filter((s) => s.classId === c.id).length}</td><td className="w-1/3 px-2"><div className="flex items-center gap-2"><div className="w-24"><Bar value={v} max={100} /></div>{v}%</div></td></tr>; })}</Table></Card>}
      {tab === 'tea' && <Card title="Giáo viên"><Table head={['Giáo viên', 'Lớp', 'Học viên', 'Buổi trong tháng']}>{teachers.map((t) => { const cs = active.filter((c) => c.teacher === t); return <tr key={t}><td className="whitespace-nowrap px-2 py-2 font-semibold">{t}</td><td className="px-2">{cs.map((c) => c.code).join(', ')}</td><td className="px-2">{db.students.filter((s) => cs.some((c) => c.id === s.classId)).length}</td><td className="px-2">{cs.reduce((n, c) => n + monthDates(month, c.days).filter((d) => !db.cancelled[`${c.id}|${d}`]).length, 0)}</td></tr>; })}</Table></Card>}
      {tab === 'sale' && <Card title="Hiệu quả tư vấn"><Table head={['Người phụ trách', 'Lead', 'Đã ghi danh', 'Tỷ lệ']}>{db.settings.sales.map((p) => { const l = db.leads.filter((x) => x.owner === p); const ok = l.filter((x) => x.stage === 'Đã ghi danh').length; return <tr key={p}><td className="px-2 py-2">{p}</td><td className="px-2">{l.length}</td><td className="px-2">{ok}</td><td className="px-2">{l.length ? Math.round((ok / l.length) * 100) : 0}%</td></tr>; })}</Table></Card>}
      {tab === 'money' && <Card title="Thu học phí tháng 12"><div className="grid gap-3 sm:grid-cols-3">{[['Phải thu', sum((r) => r.t.total)], ['Đã thu', sum((r) => Math.min(r.s.paid, r.t.total))], ['Còn lại', sum((r) => r.t.due)]].map(([k, v]) => <div key={k} className="rounded-xl bg-sky-50 p-3"><p className="text-sm">{k}</p><b className="font-display text-xl">{money(v)}</b></div>)}</div><p className="mb-2 mt-4 text-sm font-semibold">Theo chương trình (phải thu)</p>{Object.entries(PROGRAMS).map(([k, p]) => { const v = sum((r) => r.t.c.program === k ? r.t.total : 0); return <div key={k} className="mb-2 text-sm"><div className="flex justify-between"><span>{p.name}</span><b>{money(v)}</b></div><Bar value={v} max={sum((r) => r.t.total)} /></div>; })}</Card>}
    </>}
  </div>);
}

export function Attendance({ db, set, initial }) {
  const [date, setDate] = useState(initial || TODAY);
  const [open, setOpen] = useState('');
  const list = db.classes.filter((c) => c.status === 'Đang diễn ra' && c.days.includes(dow(date)) && !db.cancelled[`${c.id}|${date}`]).sort((a, b) => a.time.localeCompare(b.time));
  const locked = date > TODAY || !date.startsWith(MONTH);
  const mark = (ids, v) => set((d) => ({ ...d, attendance: { ...d.attendance, ...Object.fromEntries(ids.map((id) => [`${id}|${date}`, v])) } }));
  return (<div className="space-y-3">
    <div className="flex flex-wrap items-center gap-2">
      <button className={ghost + ' !px-2'} onClick={() => setDate(addDays(date, -1))} aria-label="Ngày trước"><ChevronLeft size={16} /></button>
      <input type="date" aria-label="Ngày điểm danh" className={input + ' !w-auto'} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
      <button className={ghost + ' !px-2'} onClick={() => setDate(addDays(date, 1))} aria-label="Ngày sau"><ChevronRight size={16} /></button>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={db.feeAbsent} onChange={(e) => set((d) => ({ ...d, feeAbsent: e.target.checked }))} />Vắng không phép vẫn tính phí</label>
    </div>
    {locked && <p className="text-sm text-amber-800">{date > TODAY ? 'Buổi chưa diễn ra nên chưa điểm danh được.' : 'Bản mẫu chỉ điểm danh trong tháng 12/2026.'}</p>}
    {!list.length && <Blank title="Không có lớp nào trong ngày này" />}
    {list.map((c) => { const st = db.students.filter((s) => s.classId === c.id && s.status !== 'Nghỉ' && s.status !== 'Bảo lưu'); const done = st.filter((s) => db.attendance[`${s.id}|${date}`]).length; const isOpen = open === c.id;
      return <Card key={c.id}>
        <button className="flex w-full flex-wrap items-center justify-between gap-2 text-left" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? '' : c.id)}><span><Tag p={c.program} /> <b>{c.code} · {c.name}</b><span className="block text-sm text-slate-600">{c.time} · {c.room} · {c.teacher}</span></span><span className="rounded-full bg-sky-100 px-3 py-1 text-sm font-semibold">{done}/{st.length} đã điểm danh</span></button>
        {isOpen && <div className="mt-3 space-y-2">
          <button className={primary} disabled={locked} onClick={() => mark(st.map((s) => s.id), 'present')}>Cả lớp có mặt</button>
          {st.map((s) => { const t = tuition(db, s), k = `${s.id}|${date}`, v = db.attendance[k];
            return <div key={s.id} data-code={s.code} className="rounded-xl border border-sky-100 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-semibold">{s.name}</p><p className="font-mono text-xs text-slate-500">{s.code}{s.status === 'Học thử' && ' · Học thử'}</p></div>
                <div className="flex flex-wrap gap-1">{[['present', 'Có mặt', 'bg-emerald-700'], ['excused', 'Vắng có phép', 'bg-amber-700'], ['absent', 'Vắng không phép', 'bg-rose-700']].map(([val, l, col]) => <button key={val} disabled={locked} aria-pressed={v === val} onClick={() => mark([s.id], val)} className={btn + (v === val ? ` ${col} text-white` : ' bg-slate-100 text-slate-700')}>{l}</button>)}</div></div>
              <p className="mt-1 text-sm text-slate-600">Tháng 12: {t.present} có mặt · {t.absent + t.excused} vắng → <b className="text-sky-900">{money(t.total)}</b></p>
              <input className={input + ' mt-2'} disabled={locked} aria-label={'Nhận xét cho ' + s.name} placeholder="Nhận xét buổi học này" value={db.notes[k] || ''} onChange={(e) => set((d) => ({ ...d, notes: { ...d.notes, [k]: e.target.value } }))} />
            </div>; })}
        </div>}
      </Card>; })}
  </div>);
}
