// PayslipView: a clean printable payslip, used by both admin and employee. Owner: Haider
// "Print / Save as PDF" calls window.print(); the print styles in index.css hide the menu and buttons.
import { formatMoneyExact, formatMonth } from '../format.js'
import Button from '../components/Button.jsx'
import Assistant from '../components/Assistant.jsx'

// One line in the earnings or deductions table
function Row({ label, value, bold }) {
  return (
    <tr className={`border-b border-line last:border-0 ${bold ? 'font-bold' : ''}`}>
      <td className="py-2">{label}</td>
      <td className="py-2 text-right">{formatMoneyExact(value)}</td>
    </tr>
  )
}

export default function PayslipView({ payslip, onBack }) {
  const p = payslip
  return (
    <div>
      <div className="no-print flex flex-wrap gap-3 mb-4">
        <Button variant="secondary" onClick={onBack}>← Back</Button>
        <Button onClick={() => window.print()}>Print / Save as PDF</Button>
      </div>

      <article className="payslip bg-card border border-line rounded-[28px] p-6 md:p-10 max-w-3xl">
        <header className="flex flex-wrap justify-between gap-4 border-b-2 border-navy pb-4 mb-6">
          <div>
            <p className="text-2xl font-semibold text-navy">Payroll Manager</p>
            <p className="text-sm text-slate-500">Salary slip</p>
          </div>
          <div className="text-right">
            <p className="font-semibold">{formatMonth(p.month)}</p>
            <p className="text-sm text-slate-500">Pay period</p>
          </div>
        </header>

        <dl className="grid grid-cols-2 gap-y-2 gap-x-6 text-sm mb-8">
          <div><dt className="text-slate-500">Employee</dt><dd className="font-semibold">{p.name}</dd></div>
          <div><dt className="text-slate-500">Employee ID</dt><dd className="font-semibold">{p.empId}</dd></div>
          <div><dt className="text-slate-500">Department</dt><dd className="font-semibold">{p.department}</dd></div>
          <div><dt className="text-slate-500">Designation</dt><dd className="font-semibold">{p.designation}</dd></div>
        </dl>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
          <section>
            <h2 className="font-semibold text-slate-900 mb-2">Earnings</h2>
            <table className="w-full"><tbody>
              <Row label="Basic salary" value={p.basic} />
              <Row label="House rent (45%)" value={p.houseRent} />
              <Row label="Medical (10%)" value={p.medical} />
              <Row label="Conveyance" value={p.conveyance} />
              <Row label="Overtime" value={p.overtimePay} />
              <Row label="Bonus" value={p.bonus} />
              <Row label="Gross pay" value={p.gross} bold />
            </tbody></table>
          </section>
          <section>
            <h2 className="font-semibold text-slate-900 mb-2">Deductions</h2>
            <table className="w-full"><tbody>
              <Row label="Absent days" value={p.absentDeduction} />
              <Row label="Provident fund (5%)" value={p.providentFund} />
              <Row label="Income tax" value={p.tax} />
              <Row label="Total deductions" value={p.totalDeductions} bold />
            </tbody></table>
          </section>
        </div>

        <div className="mt-8 bg-accent rounded-[24px] p-5 flex flex-wrap justify-between items-center gap-2">
          <p className="font-medium text-[#1F1F1F]">Net pay</p>
          <p className="text-4xl font-light tracking-tight text-[#1F1F1F]">{formatMoneyExact(p.netPay)}</p>
        </div>
        <p className="text-xs text-slate-500 mt-4">Tax: simplified slabs for this project, not official tax law. This is a computer-generated payslip.</p>
      </article>

      <div className="max-w-3xl mt-6">
        <Assistant title="Questions about this payslip?" context={{ payslip: p }}
          suggestions={['Explain my deductions', 'How was my tax worked out?', 'What is provident fund?']} />
      </div>
    </div>
  )
}
