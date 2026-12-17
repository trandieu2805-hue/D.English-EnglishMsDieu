import React, { useState } from 'react';
import { Plus, Search, Upload, Download, Users, Link2, ArrowUpDown, BookOpen, Inbox, ClipboardCheck, GraduationCap } from 'lucide-react';
import { Card, Modal, Field, Table, Tag, Status, Empty, CopyBtn, primary, ghost, input } from './ui';
import { Builder } from './admin';
import { Tabs, Blank } from './ops';
import Invoice from './invoice';
import { PROGRAMS, DOW, TODAY, pad, money, dmy, tuition } from './data';

const nextNo = (list, prefix) => pad(Math.max(0, ...list.filter((x) => x.code.startsWith(prefix)).map((x) => Number(x.code.split('-').pop()))) + 1);
export const studentCode = (db, classId) => { const p = db.classes.find((c) => c.id === classId).program; return `DE-${p}-${nextNo(db.students, `DE-${p}-`)}`; };
export const blankMonthly = { scores: { Nghe: 0, Nói: 0, Đọc: 0, Viết: 0 }, strengths: 'Chưa có nhận xét.', improve: 'Chưa có nhận xét.', plan: 'Chưa có kế hoạch.' };
export const newStudent = (d, f, id) => ({ ...d, students: [...d.students, { id, code: studentCode(d, f.classId), name: f.name, classId: f.classId, parent: f.parent || '', phone: f.phone || '', email: f.email || '', status: f.status || 'Đang học', joined: TODAY.slice(0, 7), paid: 0, dueDate: '2026-12-31' }], monthly: { ...d.monthly, [id]: blankMonthly } });

export function Courses({ db, set, go }) {
  const [tab, setTab] = useState('Tất cả'), [prog, setProg] = useState('ALL'), [az, setAz] = useState(true), [mine, setMine] = useState(false);
  const [modal, setModal] = useState(''), [sel, setSel] = useState(''), [f, setF] = useState({});
  const list = db.classes.filter((c) => (tab === 'Tất cả' || c.status === tab) && (prog === 'ALL' || c.program === prog) && (!mine || c.teacher.includes(db.settings.brand.founder))).sort((a, b) => a.name.localeCompare(b.name, 'vi') * (az ? 1 : -1));
  const code = (p) => `${p}-${nextNo(db.classes, p + '-')}`;
  const bind = (k, num) => ({ className: input, value: f[k], onChange: (e) => setF({ ...f, [k]: num ? Number(e.target.value) : e.target.value }) });
  const save = (e) => { e.preventDefault(); set((d) => ({ ...d, classes: [...d.classes, { ...f, id: 'c' + Date.now(), code: code(f.program), meet: '', zalo: '', drive: '' }] }), `Thêm lớp ${code(f.program)}`); setModal(''); };
  const edit = (id, k, v) => set((d) => ({ ...d, classes: d.classes.map((c) => c.id === id ? { ...c, [k]: v } : c) }));
  const c = db.classes.find((x) => x.id === sel);
  return (<div className="space-y-3">
    <Tabs value={tab} onChange={setTab} items={['Tất cả', 'Đang diễn ra', 'Tạm nghỉ', 'Đã lên lịch', 'Nháp'].map((s) => [s, s, s === 'Tất cả' ? db.classes.length : db.classes.filter((x) => x.status === s).length])} />
    <div className="flex flex-wrap gap-2">
      <select aria-label="Danh mục" className={input + ' !w-auto'} value={prog} onChange={(e) => setProg(e.target.value)}><option value="ALL">Tất cả danh mục</option>{Object.entries(PROGRAMS).map(([k, p]) => <option key={k} value={k}>{p.name}</option>)}</select>
      <button className={ghost} onClick={() => setAz(!az)}><ArrowUpDown size={15} />{az ? 'Từ A đến Z' : 'Từ Z đến A'}</button>
      <button className={ghost} aria-pressed={mine} onClick={() => setMine(!mine)}>{mine ? 'Đang xem: khóa của tôi' : 'Khóa của tôi'}</button>
      <button className={ghost} onClick={() => go('website')}><Link2 size={15} />Link đăng ký</button>
      <button className={primary} onClick={() => { setF({ program: 'GS', name: '', teacher: 'Cô Trần Thị Diệu', days: [1, 4], time: '17:30 - 19:00', room: 'Phòng 101', feeMode: 'session', rate: 120000, courseFee: 2880000, courseSessions: 24, status: 'Đang diễn ra' }); setModal('new'); }}><Plus size={15} />Khóa học mới</button>
    </div>
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{list.map((x) => { const n = db.students.filter((s) => s.classId === x.id).length; return (
      <button key={x.id} data-course={x.code} onClick={() => setSel(x.id)} className="min-w-0 rounded-2xl border border-sky-100 bg-white p-4 text-left hover:border-sky-400">
        <span className="flex items-center justify-between gap-2"><b className="font-display text-sky-900">{x.code}</b><Tag p={x.program} /></span>
        <b className="mt-1 block">{x.name}</b><span className="block text-sm text-slate-600">{x.teacher}<br />{x.days.map((d) => DOW[d]).join(', ')} · {x.time} · {x.room}</span>
        <span className="mt-2 flex justify-between text-sm"><span>{n} học viên</span><span className="text-slate-500">{x.status}</span></span>
      </button>); })}</div>
    {!list.length && <Blank icon={BookOpen} title="Không tìm thấy khóa học" action={<button className={ghost} onClick={() => { setTab('Tất cả'); setProg('ALL'); setMine(false); }}>Xóa bộ lọc</button>}>Không có khóa học nào khớp bộ lọc này.</Blank>}
    {c && <Modal wide title={`${c.code} · ${c.name}`} onClose={() => setSel('')}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Trạng thái"><select className={input} value={c.status} onChange={(e) => edit(c.id, 'status', e.target.value)}>{['Đang diễn ra', 'Tạm nghỉ', 'Đã lên lịch', 'Nháp'].map((s) => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Tính học phí theo"><select className={input} value={c.feeMode} onChange={(e) => edit(c.id, 'feeMode', e.target.value)}><option value="session">Buổi học</option><option value="course">Khóa học</option></select></Field>
        <Field label={c.feeMode === 'course' ? 'Học phí cả khóa (₫)' : 'Đơn giá mỗi buổi (₫)'}><input type="number" min="0" className={input} value={c.feeMode === 'course' ? c.courseFee : c.rate} onChange={(e) => edit(c.id, c.feeMode === 'course' ? 'courseFee' : 'rate', Math.max(0, Number(e.target.value)))} /></Field>
        {[['meet', 'Link Google Meet / Zoom'], ['zalo', 'Link nhóm Zalo'], ['drive', 'Link Google Drive']].map(([k, l]) => <Field key={k} label={l}><input className={input} placeholder="https://" value={c[k]} onChange={(e) => edit(c.id, k, e.target.value)} /></Field>)}
      </div>
      <p className="mb-1 mt-4 font-semibold">Danh sách lớp</p>
      <Table head={['Mã HV', 'Họ tên', 'Trạng thái']}>{db.students.filter((s) => s.classId === c.id).map((s) => <tr key={s.id}><td className="whitespace-nowrap px-2 py-1 font-mono text-xs">{s.code}</td><td className="px-2">{s.name}</td><td className="px-2">{s.status}</td></tr>)}</Table>
    </Modal>}
    {modal === 'new' && <Modal title="Khóa học mới" onClose={() => setModal('')}><form onSubmit={save} className="space-y-3">
      <p className="rounded-lg bg-sky-50 p-2 text-sm">Mã lớp tự động: <b className="font-mono">{code(f.program)}</b></p>
      <Field label="Chương trình"><select {...bind('program')}>{Object.entries(PROGRAMS).map(([k, p]) => <option key={k} value={k}>{p.name}</option>)}</select></Field>
      <Field label="Tên lớp"><input required {...bind('name')} /></Field><Field label="Giáo viên"><input {...bind('teacher')} /></Field>
      <div className="flex flex-wrap gap-3">{DOW.map((d, i) => <label key={d} className="flex items-center gap-1 text-sm"><input type="checkbox" checked={f.days.includes(i)} onChange={() => setF({ ...f, days: f.days.includes(i) ? f.days.filter((x) => x !== i) : [...f.days, i] })} />{d}</label>)}</div>
      <Field label="Giờ học (dạng 17:30 - 19:00)"><input required pattern="\d{2}:\d{2} - \d{2}:\d{2}" {...bind('time')} /></Field>
      <Field label="Phòng"><select {...bind('room')}>{db.settings.rooms.map((r) => <option key={r}>{r}</option>)}</select></Field>
      <Field label="Đơn giá mỗi buổi (₫)"><input type="number" min="0" {...bind('rate', true)} /></Field>
      <button className={primary + ' w-full'}>Lưu khóa học</button>
    </form></Modal>}
  </div>);
}

export function Students({ db, set, initial, query }) {
  const [tab, setTab] = useState(['attention', 'new', 'Học thử', 'Đang học', 'Bảo lưu', 'Nghỉ'].includes(initial) ? initial : 'all');
  const [q, setQ] = useState(query || ''), [cls, setCls] = useState('ALL'), [page, setPage] = useState(0), [modal, setModal] = useState(''), [sel, setSel] = useState(''), [inv, setInv] = useState('');
  const [f, setF] = useState({ classId: db.classes[0].id, name: '', parent: '', phone: '', email: '' });
  const [csv, setCsv] = useState(''), [msg, setMsg] = useState('');
  const rows = db.students.map((s) => ({ s, t: tuition(db, s) }));
  const TESTS = { all: () => true, 'Đang học': (r) => r.s.status === 'Đang học', overdue: (r) => r.t.status === 'overdue', attention: (r) => r.t.held >= 3 && r.t.rate < 70, renew: (r) => r.s.status === 'Đang học' && r.t.c.feeMode === 'course' && r.t.due > 0, new: (r) => r.s.joined === TODAY.slice(0, 7), 'Học thử': (r) => r.s.status === 'Học thử', 'Bảo lưu': (r) => r.s.status === 'Bảo lưu', Nghỉ: (r) => r.s.status === 'Nghỉ' };
  const list = rows.filter((r) => TESTS[tab](r) && (cls === 'ALL' || r.s.classId === cls) && `${r.s.name} ${r.s.code} ${r.s.email} ${r.s.phone} ${r.s.parent}`.toLowerCase().includes(q.toLowerCase()));
  const pages = Math.max(1, Math.ceil(list.length / 20)), at = Math.min(page, pages - 1);
  const bind = (k) => ({ className: input, value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const save = (e) => { e.preventDefault(); set((d) => newStudent(d, f, 's' + Date.now()), `Thêm học viên ${f.name}`); setModal(''); setF({ ...f, name: '', parent: '', phone: '', email: '' }); };
  const importCsv = () => {
    const lines = csv.split('\n').map((l) => l.split(/[,;\t]/).map((x) => x.trim())).filter((x) => x[0]);
    const good = lines.filter((x) => db.classes.some((c) => c.code === (x[1] || '').toUpperCase()));
    set((d) => good.reduce((acc, [name, code, parent, phone, email], i) => newStudent(acc, { name, parent, phone, email, classId: acc.classes.find((c) => c.code === code.toUpperCase()).id }, `s${Date.now()}-${i}`), d), `Nhập ${good.length} học viên`);
    setMsg(`Đã nhập ${good.length} học viên.${good.length < lines.length ? ` Bỏ qua ${lines.length - good.length} dòng sai mã lớp.` : ''}`); setCsv('');
  };
  const exportCsv = ['Họ tên,Mã HV,Mã lớp,Phụ huynh,Điện thoại,Email,Trạng thái', ...list.map(({ s, t }) => [s.name, s.code, t.c.code, s.parent, s.phone, s.email, s.status].map((v) => `"${String(v).replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`).join(','))].join('\n');
  const s = db.students.find((x) => x.id === sel);
  const edit = (k, v) => set((d) => ({ ...d, students: d.students.map((x) => x.id === sel ? { ...x, [k]: v } : x) }));
  return (<div className="space-y-3">
    <Tabs value={tab} onChange={(v) => { setTab(v); setPage(0); }} items={[['all', 'Tất cả'], ['Đang học', 'Đang học'], ['overdue', 'Quá hạn'], ['attention', 'Cần chú ý'], ['renew', 'Sắp tái tục'], ['new', 'Mới'], ['Học thử', 'Học thử'], ['Bảo lưu', 'Bảo lưu'], ['Nghỉ', 'Nghỉ']].map(([k, l]) => [k, l, rows.filter(TESTS[k]).length])} />
    <div className="flex flex-wrap gap-2">
      <label className="relative min-w-0 flex-1 basis-56"><Search size={15} className="absolute left-3 top-3 text-slate-400" /><input aria-label="Tìm học viên" className={input + ' !pl-9'} placeholder="Tìm theo tên, mã, email hoặc SĐT" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} /></label>
      <select aria-label="Lớp học" className={input + ' !w-auto max-w-full'} value={cls} onChange={(e) => { setCls(e.target.value); setPage(0); }}><option value="ALL">Tất cả lớp học</option>{db.classes.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}</select>
      <button className={ghost} onClick={() => { setMsg(''); setModal('import'); }}><Upload size={15} />Nhập</button>
      <button className={ghost} onClick={() => setModal('export')}><Download size={15} />Xuất</button>
      <button className={ghost} onClick={() => setModal('parents')}><Users size={15} />Phụ huynh</button>
      <button className={primary} onClick={() => setModal('add')}><Plus size={15} />Thêm học viên</button>
    </div>
    <Card>
      <Table head={['Mã HV', 'Họ tên', 'Lớp', 'Điện thoại', 'Trạng thái', 'Chuyên cần', 'Học phí']}>
        {list.slice(at * 20, at * 20 + 20).map(({ s: x, t }) => <tr key={x.id} className="hover:bg-sky-50"><td className="whitespace-nowrap px-2 py-2 font-mono text-xs">{x.code}</td><td className="whitespace-nowrap px-2"><button className="font-semibold text-sky-800 underline" onClick={() => setSel(x.id)}>{x.name}</button></td><td className="whitespace-nowrap px-2">{t.c.code}</td><td className="whitespace-nowrap px-2">{x.phone}</td><td className="whitespace-nowrap px-2">{x.status}</td><td className="px-2">{t.held ? t.rate + '%' : '–'}</td><td className="px-2"><Status s={t.status} /></td></tr>)}
      </Table>
      {!list.length && <Empty>Không có học viên khớp bộ lọc.</Empty>}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm"><span>{list.length} học viên · trang {at + 1}/{pages}</span><span className="flex gap-2"><button className={ghost} disabled={!at} onClick={() => setPage(at - 1)}>Trước</button><button className={ghost} disabled={at + 1 >= pages} onClick={() => setPage(at + 1)}>Sau</button></span></div>
    </Card>
    {s && <Modal title={`${s.name} · ${s.code}`} onClose={() => setSel('')}><div className="space-y-3">
      {[['name', 'Họ tên'], ['parent', 'Phụ huynh'], ['phone', 'Điện thoại'], ['email', 'Email']].map(([k, l]) => <Field key={k} label={l}><input className={input} value={s[k]} onChange={(e) => edit(k, e.target.value)} /></Field>)}
      <Field label="Trạng thái"><select className={input} value={s.status} onChange={(e) => edit('status', e.target.value)}>{['Đang học', 'Học thử', 'Bảo lưu', 'Nghỉ'].map((v) => <option key={v}>{v}</option>)}</select></Field>
      {db.settings.fields.map((k) => <Field key={k} label={k}><input className={input} value={s.custom?.[k] || ''} onChange={(e) => edit('custom', { ...s.custom, [k]: e.target.value })} /></Field>)}
      <button className={primary + ' w-full'} onClick={() => { setSel(''); setInv(s.id); }}>Xem phiếu học phí và nhận xét</button>
    </div></Modal>}
    {inv && <Invoice db={db} student={db.students.find((x) => x.id === inv)} onClose={() => setInv('')} />}
    {modal === 'add' && <Modal title="Thêm học viên" onClose={() => setModal('')}><form onSubmit={save} className="space-y-3">
      <p className="rounded-lg bg-sky-50 p-2 text-sm">Mã học viên tự động: <b className="font-mono">{studentCode(db, f.classId)}</b></p>
      <Field label="Lớp"><select {...bind('classId')}>{db.classes.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}</select></Field>
      <Field label="Họ tên"><input required {...bind('name')} /></Field><Field label="Phụ huynh"><input {...bind('parent')} /></Field><Field label="Điện thoại"><input {...bind('phone')} /></Field><Field label="Email"><input type="email" {...bind('email')} /></Field>
      <button className={primary + ' w-full'}>Lưu học viên</button>
    </form></Modal>}
    {modal === 'import' && <Modal title="Nhập danh sách học viên" onClose={() => setModal('')}><p className="mb-2 text-sm">Dán từ Excel, mỗi dòng một học viên, theo thứ tự: họ tên, mã lớp, phụ huynh, điện thoại, email.</p><textarea aria-label="Danh sách" rows={8} className={input} placeholder="Nguyễn Văn A, GS-001, Chị Lan, 09..., email" value={csv} onChange={(e) => setCsv(e.target.value)} /><button className={primary + ' mt-2'} disabled={!csv.trim()} onClick={importCsv}>Nhập</button>{msg && <p className="mt-2 text-sm font-semibold">{msg}</p>}</Modal>}
    {modal === 'export' && <Modal title={`Xuất ${list.length} học viên`} onClose={() => setModal('')}><p className="mb-2 text-sm">Sao chép rồi dán vào Excel hoặc Google Sheets (chọn tách cột theo dấu phẩy).</p><textarea readOnly aria-label="Dữ liệu CSV" rows={8} className={input} value={exportCsv} /><div className="mt-2"><CopyBtn text={exportCsv} /></div></Modal>}
    {modal === 'parents' && <Modal wide title="Phụ huynh" onClose={() => setModal('')}><Table head={['Phụ huynh', 'Học viên', 'Điện thoại', 'Email']}>{list.filter((r) => r.s.parent && r.s.parent !== 'Học viên tự đóng').map(({ s: x }) => <tr key={x.id}><td className="whitespace-nowrap px-2 py-1">{x.parent}</td><td className="whitespace-nowrap px-2">{x.name}</td><td className="whitespace-nowrap px-2">{x.phone}</td><td className="px-2">{x.email}</td></tr>)}</Table></Modal>}
  </div>);
}

export function Grading({ db, set }) {
  const [view, setView] = useState('todo'), [order, setOrder] = useState('old'), [make, setMake] = useState(false), [q, setQ] = useState('');
  const all = Object.entries(db.submissions).map(([k, sub]) => { const [aid, sid] = k.split('|'); return { k, sub, a: db.assignments.find((x) => x.id === aid), s: db.students.find((x) => x.id === sid) }; }).filter((r) => r.a && r.s).map((r) => ({ ...r, c: db.classes.find((c) => c.id === r.a.classId) }));
  const mine = (r) => r.c.teacher.includes(db.settings.brand.founder);
  const TESTS = { todo: (r) => !r.sub.done, done: (r) => r.sub.done, mine, all: () => true };
  const list = all.filter((r) => TESTS[view](r) && `${r.a.title} ${r.c.code} ${r.s.name}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.sub.at.localeCompare(b.sub.at) * (order === 'old' ? 1 : -1));
  const grade = (k, p) => set((d) => ({ ...d, submissions: { ...d.submissions, [k]: { ...d.submissions[k], ...p } } }));
  return (<div className="space-y-3">
    <div className="flex flex-wrap gap-2"><input aria-label="Tìm bài" className={input + ' !w-auto flex-1'} placeholder="Tìm lớp, bài tập hoặc học viên" value={q} onChange={(e) => setQ(e.target.value)} /><button className={primary} onClick={() => setMake(!make)}><Plus size={15} />{make ? 'Đóng trình tạo đề' : 'Tạo đề mới'}</button></div>
    {make && <Builder db={db} set={set} />}
    <div className="gap-4 md:flex">
      <div className="mb-3 flex gap-1 overflow-x-auto md:w-52 md:shrink-0 md:flex-col">{[['todo', 'Cần chấm', Inbox], ['done', 'Đã chấm', ClipboardCheck], ['mine', 'Lớp của tôi', GraduationCap], ['all', 'Tất cả giáo viên', Users]].map(([k, l, I]) => <button key={k} aria-pressed={view === k} onClick={() => setView(k)} className={'flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold ' + (view === k ? 'bg-sky-100 text-sky-900' : 'text-slate-600')}><I size={15} />{l}<span className="ml-auto rounded-full bg-white px-2 text-xs">{all.filter(TESTS[k]).length}</span></button>)}</div>
      <div className="min-w-0 flex-1 space-y-3">
        <select aria-label="Sắp xếp" className={input + ' !w-auto'} value={order} onChange={(e) => setOrder(e.target.value)}><option value="old">Chờ lâu nhất</option><option value="new">Mới nhất</option></select>
        {list.map(({ k, sub, a, s, c }) => <Card key={k} title={`${s.name} · ${a.title}`} action={<Tag p={c.program} />}>
          <p className="text-xs text-slate-500">{c.code} · nộp {dmy(sub.at)}{sub.auto && ` · trắc nghiệm đúng ${sub.auto}`}{sub.file && ` · tệp ${sub.file}`}</p>
          {a.questions.map((x, i) => x.type === 'essay' && <p key={i} className="my-2 whitespace-pre-wrap break-words rounded-lg bg-sky-50 p-2 text-sm">{sub.answers[i] || '(không nhập bài viết)'}</p>)}
          <div className="mt-2 flex flex-wrap gap-2"><input type="number" min="0" max="10" step="0.5" aria-label="Điểm" placeholder="Điểm /10" className={input + ' !w-28'} value={sub.score ?? ''} onChange={(e) => grade(k, { score: e.target.value === '' ? null : Math.min(10, Math.max(0, Number(e.target.value))) })} /><input aria-label="Nhận xét bài" placeholder="Nhận xét bài làm" className={input + ' !w-auto flex-1 basis-40'} value={sub.feedback} onChange={(e) => grade(k, { feedback: e.target.value })} />
            <button className={sub.done ? ghost : primary} disabled={!sub.done && sub.score == null} onClick={() => grade(k, { done: !sub.done })}>{sub.done ? 'Chấm lại' : 'Trả bài'}</button></div>
        </Card>)}
        {!list.length && <Blank title={view === 'todo' ? 'Đã chấm hết bài' : 'Chưa có bài nào'}>Bài học viên nộp sẽ hiện ở đây.</Blank>}
      </div>
    </div>
  </div>);
}
