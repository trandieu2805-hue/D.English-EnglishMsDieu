import React, { useState, useEffect, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { GraduationCap, Sun, CalendarDays, LayoutGrid, BellRing, BookOpen, Users, UserCheck, ClipboardCheck, Library, Filter, Inbox, MessageCircle, Globe, CreditCard, Briefcase, Settings as Cog, PanelLeft, Bell, Search } from 'lucide-react';
import { Notify, Progress } from './admin';
import { Today, WeekCalendar, Report, Attendance } from './ops';
import { Courses, Students, Grading } from './people';
import { LibraryPage, Leads, InboxPage, ZaloPage, WebsitePage } from './growth';
import Fees from './money';
import Settings from './settings';
import Student, { STUDENT_TABS } from './student';
import { seed, TODAY, dmy } from './data';
import { btn, ghost, input } from './ui';

const NAV = [
  ['', [['today', 'Hôm nay', Sun], ['calendar', 'Lịch học', CalendarDays], ['report', 'Báo cáo quản lý', LayoutGrid], ['notify', 'Nhắn tin & nhắc việc', BellRing]]],
  ['Lớp học', [['courses', 'Khóa học', BookOpen], ['students', 'Học viên', Users], ['attendance', 'Điểm danh', UserCheck], ['grading', 'Chấm bài', ClipboardCheck], ['library', 'Thư viện', Library]]],
  ['Tuyển sinh', [['lead', 'Lead', Filter], ['inbox', 'Hộp thư', Inbox], ['zalo', 'Zalo', MessageCircle], ['website', 'Website', Globe]]],
  ['Tài chính', [['fees', 'Thanh toán', CreditCard], ['ops', 'Vận hành', Briefcase]]],
  ['Hệ thống', [['settings', 'Cài đặt', Cog]]],
];
const PAGES = { today: Today, calendar: (p) => <WeekCalendar {...p} classes={p.db.classes} />, report: Report, notify: Notify, courses: Courses, students: Students, attendance: Attendance, grading: Grading, library: LibraryPage, lead: Leads, inbox: InboxPage, zalo: ZaloPage, website: WebsitePage, fees: Fees, ops: Progress, settings: Settings };

const KEY = 'denglish-demo-v2';
const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d?.v === 2) return d; } catch {} return seed(); };

function App() {
  const [db, setRaw] = useState(load);
  // set(fn, "mô tả") ghi thêm một dòng vào nhật ký hoạt động.
  const set = useCallback((fn, text) => setRaw((d) => { const n = typeof fn === 'function' ? fn(d) : fn; return text ? { ...n, log: [{ id: Date.now() + Math.random(), time: new Date().toTimeString().slice(0, 5), text }, ...n.log].slice(0, 50) } : n; }), []);
  const [role, setRole] = useState('admin');
  const [route, setRoute] = useState({ page: 'today', arg: '', n: 0 });
  const [stab, setStab] = useState('home'), [sid, setSid] = useState('s1'), [open, setOpen] = useState('');
  const [menu, setMenu] = useState(false), [side, setSide] = useState(true), [confirm, setConfirm] = useState(false), [q, setQ] = useState('');
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ ...db, library: db.library.map((l) => l.url.startsWith('blob:') ? { ...l, url: '', note: 'Cần tải tệp lại' } : l) })); } catch {} }, [db]);
  const admin = role === 'admin';
  const go = (page, arg = '') => { if (admin) setRoute((r) => ({ page, arg, n: r.n + 1 })); else { setStab(page); if (arg) setOpen(arg); } setMenu(false); scrollTo(0, 0); };
  const s = db.students.find((x) => x.id === sid) || db.students[0];
  const groups = admin ? NAV : [['', STUDENT_TABS]];
  const current = admin ? route.page : stab;
  const title = groups.flatMap((g) => g[1]).find((x) => x[0] === current)?.[1];
  const badge = { inbox: db.requests.filter((r) => !r.done).length, grading: Object.values(db.submissions).filter((x) => !x.done).length };
  const Page = PAGES[route.page];
  const found = q.trim().length > 1 ? db.students.filter((x) => `${x.name} ${x.code} ${x.phone}`.toLowerCase().includes(q.toLowerCase())).slice(0, 6) : [];
  return (<div className="min-h-screen bg-[#F8FCFF] text-slate-800 lg:flex">
    {menu && <button aria-label="Đóng menu" className="no-print fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={() => setMenu(false)} />}
    <aside className={'no-print fixed bottom-0 left-0 top-0 z-30 w-60 shrink-0 overflow-y-auto border-r border-sky-100 bg-[#E0F2FE] px-3 py-4 pt-[max(1rem,env(safe-area-inset-top,0px))] lg:sticky lg:h-screen ' + (menu ? 'block ' : 'hidden ') + (side ? 'lg:block' : 'lg:hidden')}>
      <div className="mb-3 flex items-center gap-2 px-1"><span className="rounded-full bg-sky-700 p-2 text-white"><GraduationCap size={20} /></span><div className="min-w-0"><p className="truncate font-display text-lg font-extrabold leading-tight text-sky-950">{db.settings.brand.name}</p><p className="text-xs text-slate-600">{admin ? 'Chủ sở hữu' : 'Học viên / Phụ huynh'}</p></div></div>
      <nav aria-label="Chức năng">{groups.map(([g, items]) => <div key={g} className="mb-2">{g && <p className="px-3 py-1 text-xs font-semibold text-slate-500">{g}</p>}{items.map(([k, l, I]) => <button key={k} data-nav={k} aria-current={current === k} onClick={() => go(k)} className={'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold ' + (current === k ? 'bg-white text-sky-900 shadow-sm' : 'text-slate-700 hover:bg-white/60')}><I size={16} className="shrink-0 text-sky-700" />{l}{admin && badge[k] > 0 && <span className="ml-auto rounded-full bg-sky-700 px-1.5 text-xs text-white">{badge[k]}</span>}</button>)}</div>)}</nav>
      <div className="mt-3 border-t border-sky-200 pt-3 text-xs text-slate-600"><p className="px-1 font-semibold text-slate-800">{db.settings.brand.founder}</p><p className="mb-2 px-1">Dữ liệu mẫu, ngày {dmy(TODAY)}</p>
        {confirm ? <div className="flex flex-col gap-1"><button className={btn + ' bg-rose-700 text-white'} onClick={() => { setRaw(seed()); setSid('s1'); setConfirm(false); setRoute((r) => ({ page: 'today', arg: '', n: r.n + 1 })); }}>Xóa thay đổi, nạp lại</button><button className={ghost} onClick={() => setConfirm(false)}>Hủy</button></div> : <button className={ghost + ' w-full'} onClick={() => setConfirm(true)}>Đặt lại dữ liệu</button>}</div>
    </aside>
    <div className="min-w-0 flex-1">
      <header className="no-print sticky top-[env(safe-area-inset-top,0px)] z-20 border-b border-sky-100 bg-white">
        <div className="gutter flex flex-wrap items-center gap-2 py-2.5">
          <button className={ghost + ' !px-2'} aria-label="Ẩn hiện menu" onClick={() => (innerWidth < 1024 ? setMenu(!menu) : setSide(!side))}><PanelLeft size={17} /></button>
          <h1 className="mr-auto font-display text-lg font-extrabold">{title}</h1>
          {admin && <div className="relative order-last w-full sm:order-none sm:w-64"><Search size={15} className="absolute left-3 top-3 text-slate-400" /><input aria-label="Tìm nhanh" className={input + ' !pl-9'} placeholder="Tìm học viên..." value={q} onChange={(e) => setQ(e.target.value)} />
            {q.trim().length > 1 && <div className="absolute left-0 right-0 top-full z-10 mt-1 rounded-xl border border-sky-100 bg-white p-1 shadow-lg">{found.map((x) => <button key={x.id} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-sky-50" onClick={() => { setQ(''); go('students', 'q:' + x.code); }}>{x.name} <span className="text-slate-500">{x.code}</span></button>)}{!found.length && <p className="p-2 text-sm text-slate-500">Không tìm thấy.</p>}</div>}</div>}
          <div role="group" aria-label="Chọn vai trò" className="flex rounded-xl bg-sky-100 p-1">{[['admin', 'Quản trị / GV'], ['student', 'HV / Phụ huynh']].map(([k, l]) => <button key={k} aria-pressed={role === k} onClick={() => { setRole(k); setMenu(false); setQ(''); }} className={'rounded-lg px-2.5 py-1.5 text-sm font-semibold ' + (role === k ? 'bg-white text-sky-900 shadow-sm' : 'text-slate-600')}>{l}</button>)}</div>
          {admin && <button className={ghost + ' !px-2'} aria-label={`Thông báo: ${badge.inbox} yêu cầu chờ`} onClick={() => go('inbox')}><Bell size={17} />{badge.inbox > 0 && <span className="text-xs">{badge.inbox}</span>}</button>}
        </div>
      </header>
      <main className="gutter space-y-4 py-4">
        {!admin && <label className="no-print flex min-w-0 flex-wrap items-center gap-2 text-sm">Đang xem hồ sơ <select className={input + ' !w-auto max-w-full'} value={s.id} onChange={(e) => { setSid(e.target.value); setOpen(''); }}>{db.students.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.code})</option>)}</select></label>}
        {admin ? <Page key={route.n} db={db} set={set} go={go} initial={route.arg} query={route.arg.startsWith?.('q:') ? route.arg.slice(2) : ''} /> : <Student tab={stab} go={go} db={db} set={set} s={s} open={open} setOpen={setOpen} />}
      </main>
    </div>
  </div>);
}
createRoot(document.getElementById('root')).render(<App />);
