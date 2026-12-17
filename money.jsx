import React, { useState } from 'react';
import { Plus, FileText, Wallet } from 'lucide-react';
import { Card, Modal, Field, Table, Status, Empty, PayQR, primary, ghost, input } from './ui';
import { Tabs } from './ops';
import Invoice from './invoice';
import { money, dmy, tuition, memoFor } from './data';

export default function Fees({ db, set, initial, go }) {
  const [filter, setFilter] = useState(initial === 'overdue' ? 'overdue' : 'all'), [q, setQ] = useState(''), [page, setPage] = useState(0);
  const [inv, setInv] = useState(''), [qr, setQr] = useState(''), [rev, setRev] = useState(''), [modal, setModal] = useState('');
  const [f, setF] = useState({ studentId: db.students[0]?.id, title: db.settings.categories[0] || 'Phụ phí', amount: '' });
  const rows = db.students.map((s) => ({ s, t: tuition(db, s) }));
  const TESTS = { all: () => true, unpaid: (r) => r.t.due > 0 && !r.s.paid, partial: (r) => r.t.due > 0 && r.s.paid > 0, overdue: (r) => r.t.status === 'overdue', soon: (r) => r.t.status === 'soon', extra: (r) => r.t.extra > 0, paid: (r) => r.t.status === 'paid' };
  const list = rows.filter((r) => TESTS[filter](r) && `${r.s.name} ${r.s.code}`.toLowerCase().includes(q.toLowerCase()));
  const pages = Math.max(1, Math.ceil(list.length / 20)), at = Math.min(page, pages - 1);
  const find = (memo) => db.students.find((s) => memo.toUpperCase().replace(/[^A-Z0-9]/g, '').includes(s.code.replace(/-/g, '')));
  const pay = (s, amount, txId) => set((d) => ({ ...d, students: d.students.map((x) => x.id === s.id ? { ...x, paid: x.paid + amount } : x), txns: txId ? d.txns.map((x) => x.id === txId ? { ...x, done: s.name } : x) : d.txns }), `Thu ${money(amount)} của ${s.name}`);
  const rs = db.students.find((s) => s.id === rev), m = rs && db.monthly[rev];
  const upM = (p) => set((d) => ({ ...d, monthly: { ...d.monthly, [rev]: { ...d.monthly[rev], ...p } } }));
  const picked = rows.find((r) => r.s.id === f.studentId);
  const names = <select className={input} value={f.studentId} onChange={(e) => setF({ ...f, studentId: e.target.value, amount: '' })}>{db.students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}</select>;
  return (<div className="space-y-3">
    <div className="flex flex-wrap gap-2">
      <input aria-label="Tìm hóa đơn" className={input + ' !w-auto flex-1'} placeholder="Tìm theo tên hoặc mã học viên" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} />
      <button className={ghost} onClick={() => setModal('extra')}><Plus size={15} />Tạo khoản thu</button>
      <button className={primary} onClick={() => setModal('pay')}><Wallet size={15} />Thu học phí</button>
    </div>
    {db.bank.account === '0000000000' && <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm"><span>Chưa có tài khoản ngân hàng thật, mã QR đang dùng số tài khoản mẫu.</span><button className={ghost} onClick={() => go('settings', 'bank')}>Thiết lập thanh toán</button></div>}
    <Tabs value={filter} onChange={(v) => { setFilter(v); setPage(0); }} items={[['all', 'Tất cả'], ['unpaid', 'Chưa đóng'], ['partial', 'Đóng một phần'], ['soon', 'Sắp đến hạn'], ['overdue', 'Quá hạn'], ['extra', 'Phụ phí'], ['paid', 'Đã đóng']].map(([k, l]) => [k, l, rows.filter(TESTS[k]).length])} />
    <Card>
      <Table head={['Học viên', 'Buổi tính phí', 'Phải thu', 'Đã đóng', 'Còn nợ', 'Trạng thái', 'Thao tác']}>
        {list.slice(at * 20, at * 20 + 20).map(({ s, t }) => <tr key={s.id}>
          <td className="whitespace-nowrap px-2 py-2"><button className="font-semibold text-sky-800 underline" onClick={() => setInv(s.id)}>{s.name}</button><br /><span className="font-mono text-xs text-slate-500">{s.code}</span></td>
          <td className="whitespace-nowrap px-2">{t.c.feeMode === 'course' ? 'Theo khóa' : t.billable}</td><td className="whitespace-nowrap px-2">{money(t.total)}</td><td className="whitespace-nowrap px-2">{money(s.paid)}</td><td className="whitespace-nowrap px-2 font-bold">{money(t.due)}</td><td className="px-2"><Status s={t.status} /></td>
          <td className="px-2"><div className="flex gap-1"><button className={ghost + ' whitespace-nowrap'} onClick={() => setInv(s.id)}><FileText size={14} />Phiếu</button><button className={ghost + ' whitespace-nowrap'} disabled={!t.due} onClick={() => setQr(s.id)}>Mã QR</button><button className={ghost + ' whitespace-nowrap'} onClick={() => setRev(s.id)}>Nhận xét</button></div></td>
        </tr>)}
      </Table>
      {!list.length && <Empty>Không có hóa đơn nào khớp.</Empty>}
      <div className="mt-3 flex items-center justify-between gap-2 text-sm"><span>{list.length} dòng · trang {at + 1}/{pages}</span><span className="flex gap-2"><button className={ghost} disabled={!at} onClick={() => setPage(at - 1)}>Trước</button><button className={ghost} disabled={at + 1 >= pages} onClick={() => setPage(at + 1)}>Sau</button></span></div>
    </Card>
    <Card title="Đối soát chuyển khoản (giao dịch mẫu)">{db.txns.map((tx) => { const s = find(tx.memo); return <div key={tx.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-50 py-2 text-sm">
      <div className="min-w-0"><p className="font-semibold">{money(tx.amount)} · {dmy(tx.date)}</p><p className="break-words text-slate-500">{tx.memo}</p></div>
      {tx.done ? <span className="font-semibold text-emerald-700">Đã ghi nhận: {tx.done}</span> : s ? <button className={primary} onClick={() => pay(s, tx.amount, tx.id)}>Khớp với {s.name}</button> : <select className={input + ' !w-auto'} value="" aria-label="Chọn học viên" onChange={(e) => pay(db.students.find((x) => x.id === e.target.value), tx.amount, tx.id)}><option value="" disabled>Chọn học viên thủ công</option>{db.students.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.code})</option>)}</select>}
    </div>; })}</Card>
    {inv && <Invoice db={db} student={db.students.find((s) => s.id === inv)} onClose={() => setInv('')} />}
    {qr && (() => { const r = rows.find((x) => x.s.id === qr); return <Modal title={'Mã VietQR · ' + r.s.name} onClose={() => setQr('')}>{r.t.due ? <PayQR bank={db.bank} amount={r.t.due} memo={memoFor(r.s)} /> : <Empty>Học viên đã đóng đủ.</Empty>}</Modal>; })()}
    {rs && <Modal title={'Nhận xét tháng · ' + rs.name} onClose={() => setRev('')}><div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">{Object.entries(m.scores).map(([k, v]) => <Field key={k} label={k}><input type="number" min="0" max="10" className={input} value={v} onChange={(e) => upM({ scores: { ...m.scores, [k]: Math.min(10, Math.max(0, Number(e.target.value))) } })} /></Field>)}</div>
      {[['strengths', 'Ưu điểm'], ['improve', 'Cần cải thiện'], ['plan', 'Kế hoạch tháng tới']].map(([k, l]) => <Field key={k} label={l}><textarea rows={3} className={input} value={m[k]} onChange={(e) => upM({ [k]: e.target.value })} /></Field>)}
      <button className={primary + ' w-full'} onClick={() => { setRev(''); setInv(rs.id); }}>Xem phiếu</button>
    </div></Modal>}
    {modal === 'extra' && <Modal title="Tạo khoản thu" onClose={() => setModal('')}><form className="space-y-3" onSubmit={(e) => { e.preventDefault(); set((d) => ({ ...d, extras: [...d.extras, { id: 'e' + Date.now(), studentId: f.studentId, title: f.title, amount: Number(f.amount) }] }), `Tạo khoản thu ${f.title}`); setModal(''); setF({ ...f, amount: '' }); }}>
      <Field label="Học viên">{names}</Field><Field label="Nội dung"><input required list="cats" className={input} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /><datalist id="cats">{db.settings.categories.map((c) => <option key={c} value={c} />)}</datalist></Field>
      <Field label="Số tiền (₫)"><input required type="number" min="1000" className={input} value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></Field><button className={primary}>Tạo</button></form></Modal>}
    {modal === 'pay' && <Modal title="Thu học phí" onClose={() => setModal('')}><form className="space-y-3" onSubmit={(e) => { e.preventDefault(); pay(picked.s, Number(f.amount || picked.t.due)); setModal(''); setF({ ...f, amount: '' }); }}>
      <Field label="Học viên">{names}</Field><p className="text-sm">Còn nợ: <b>{money(picked?.t.due || 0)}</b></p>
      <Field label="Số tiền đã nhận (để trống nếu thu đủ)"><input type="number" min="1000" className={input} value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></Field><button className={primary} disabled={!picked?.t.due && !f.amount}>Ghi nhận</button></form></Modal>}
  </div>);
}
