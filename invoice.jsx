import React, { useRef, useState } from 'react';
import { Printer, Download, GraduationCap } from 'lucide-react';
import { Modal, PayQR, primary, Status } from './ui';
import { tuition, money, dmy, memoFor, PROGRAMS, TODAY } from './data';

const Row = ({ k, v, strong }) => <div className={'flex justify-between gap-3 py-1 ' + (strong ? 'border-t border-sky-200 pt-2 text-base font-bold' : '')}><span>{k}</span><span className="text-right tabular-nums">{v}</span></div>;
const MARK = { present: 'Có mặt', excused: 'Vắng có phép', absent: 'Vắng không phép' };

export default function Invoice({ db, student: s, onClose }) {
  const t = tuition(db, s), m = db.monthly[s.id], sheet = useRef(null);
  const [msg, setMsg] = useState('');
  const sessions = t.dates.filter((d) => db.attendance[`${s.id}|${d}`]);

  async function exportFile() {
    if (!__ARTIFACT__) return window.print();
    const d = window.claude?.use ? await window.claude.use('downloads') : null;
    if (!d) return setMsg('Chế độ xem này không cho tải tệp. Hãy mở tệp D-English.html đã được gửi kèm để in.');
    const css = [...document.querySelectorAll('style')].map((e) => e.textContent).join('\n');
    const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Phiếu học phí ${s.code}</title><style>${css}</style></head><body style="max-width:760px;margin:auto;padding:16px"><p class="no-print"><button onclick="print()" class="${primary}">In / Lưu PDF</button></p>${sheet.current.outerHTML}</body></html>`;
    try { await d.save({ filename: `Phieu-hoc-phi-${s.code}.html`, data: html }); setMsg('Đã tạo tệp phiếu. Mở tệp rồi bấm "In / Lưu PDF".'); }
    catch { setMsg('Chưa tải được tệp. Vui lòng thử lại.'); }
  }

  return (
    <Modal wide title="Xem trước phiếu học phí" onClose={onClose}>
      <div className="no-print mb-3 flex flex-wrap items-center gap-2">
        <button className={primary} onClick={exportFile}>{__ARTIFACT__ ? <Download size={15} /> : <Printer size={15} />}{__ARTIFACT__ ? 'Tải phiếu để in / xuất PDF' : 'In phiếu / Xuất PDF'}</button>
        {msg && <span className="text-sm text-slate-600">{msg}</span>}
      </div>
      <div ref={sheet} className="invoice overflow-hidden rounded-xl border border-sky-200 bg-white text-sm text-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-sky-100 px-5 py-4">
          <div className="flex items-center gap-3"><span className="rounded-xl bg-sky-700 p-2 text-white"><GraduationCap size={26} /></span><div><p className="font-display text-2xl font-extrabold text-sky-900">{db.settings.brand.name}</p><p className="text-xs">Founder: {db.settings.brand.founder}</p></div></div>
          <div className="text-right"><p className="font-display font-bold uppercase text-sky-900">Phiếu báo học phí &amp; kết quả học tập</p><p className="text-xs">Kỳ: Tháng 12/2026 · Ngày lập: {dmy(TODAY)}</p></div>
        </div>
        <div className="space-y-4 p-5">
          <div className="grid gap-x-8 sm:grid-cols-2">
            <div><Row k="Học viên" v={<b>{s.name}</b>} /><Row k="Mã học viên" v={s.code} /><Row k="Phụ huynh" v={s.parent} /></div>
            <div><Row k="Lớp" v={`${t.c.code} · ${t.c.name}`} /><Row k="Chương trình" v={PROGRAMS[t.c.program].name} /><Row k="Giáo viên" v={t.c.teacher} /></div>
          </div>
          <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            <div><h4 className="mb-1 font-bold text-sky-900">Chuyên cần</h4><Row k="Số buổi đã điểm danh" v={t.held} /><Row k="Có mặt" v={t.present} /><Row k="Vắng có phép / không phép" v={`${t.excused} / ${t.absent}`} /><Row k="Tỷ lệ chuyên cần" v={t.rate + '%'} /></div>
            <div><h4 className="mb-1 font-bold text-sky-900">Học phí</h4>
              <Row k="Hình thức" v={t.c.feeMode === 'course' ? `Theo khóa (${t.c.courseSessions} buổi)` : `${t.billable} buổi × ${money(t.c.rate)}`} />
              {t.extras.map((x) => <Row key={x.id} k={x.title} v={money(x.amount)} />)}<Row k="Tổng phải thu" v={money(t.total)} /><Row k="Đã đóng" v={money(s.paid)} /><Row k="Còn phải đóng" v={money(t.due)} strong />
              <Row k={`Hạn đóng ${dmy(s.dueDate)}`} v={<Status s={t.status} />} />
            </div>
          </div>
          {db.settings.report.showSessions && sessions.length > 0 && <p className="text-xs text-slate-600"><b>Chi tiết buổi học:</b> {sessions.map((d) => `${dmy(d).slice(0, 5)} (${MARK[db.attendance[`${s.id}|${d}`]]})`).join(', ')}</p>}
          <div className="rounded-xl bg-sky-50 p-4">
            <h4 className="mb-2 font-bold text-sky-900">Nhận xét của giáo viên trong tháng</h4>
            {db.settings.report.showScores && <div className="mb-2 flex flex-wrap gap-2">{Object.entries(m.scores).map(([k, v]) => <span key={k} className="rounded-lg bg-white px-3 py-1">{k} <b>{v}/10</b></span>)}</div>}
            <p><b>Ưu điểm:</b> {m.strengths}</p><p><b>Cần cải thiện:</b> {m.improve}</p><p><b>Kế hoạch:</b> {m.plan}</p>
          </div>
          {t.due > 0 ? <PayQR bank={db.bank} amount={t.due} memo={memoFor(s)} /> : <p className="font-semibold text-emerald-700">Không còn khoản phải đóng cho kỳ này. D.English cảm ơn gia đình.</p>}
          <p className="text-xs text-slate-600">{db.settings.report.note}</p>
        </div>
      </div>
    </Modal>
  );
}
