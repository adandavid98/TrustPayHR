import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { PayslipModal } from '../payroll/PayslipModal';
import { DominicanPdfGenerator } from '../../services/pdfGenerator';
import { formatDOP } from '../../utils/currencyFormatter';
import { formatCedula } from '../../utils/cedulaValidator';
import { 
  UserCheck, 
  Download, 
  Calendar, 
  FileText, 
  DollarSign, 
  ShieldCheck, 
  Clock, 
  Building,
  CheckCircle2,
  Award
} from 'lucide-react';
import jsPDF from 'jspdf';

export const EmployeePortalView: React.FC = () => {
  const { currentCompany, currentUser } = useAuth();
  const { employees, payrollRuns, vacations, addVacationRequest } = useData();

  // Find linked employee or default to first employee
  const currentEmp = employees.find(e => e.id === currentUser.employeeId) || employees[0];

  const [selectedPayslipItem, setSelectedPayslipItem] = useState<any>(null);
  const [selectedPeriodName, setSelectedPeriodName] = useState('');
  const [selectedPaymentDate, setSelectedPaymentDate] = useState('');

  // Vacation request form state
  const [vacStart, setVacStart] = useState('');
  const [vacEnd, setVacEnd] = useState('');
  const [vacDays, setVacDays] = useState(7);
  const [vacSuccess, setVacSuccess] = useState('');

  if (!currentEmp) {
    return <div className="p-8 text-center text-xs text-slate-400">No se encontró perfil de colaborador.</div>;
  }

  // Filter payslips for this employee from historical runs
  const myPayslips = payrollRuns.flatMap(run => {
    const item = run.items.find(i => i.employeeId === currentEmp.id);
    if (!item) return [];
    return [{
      runId: run.id,
      periodName: run.periodName,
      paymentDate: run.paymentDate,
      item,
    }];
  });

  const handleRequestVacation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vacStart || !vacEnd) return;

    addVacationRequest({
      id: 'vac_' + Date.now().toString(36),
      companyId: currentCompany.id,
      employeeId: currentEmp.id,
      startDate: vacStart,
      endDate: vacEnd,
      daysRequested: Number(vacDays),
      status: 'PENDIENTE',
      reason: 'Solicitud enviada a través del Portal de Autoservicio',
      createdAt: new Date().toISOString(),
    });

    setVacSuccess('¡Solicitud de vacaciones enviada a Gestión Humana!');
    setVacStart('');
    setVacEnd('');
    setTimeout(() => setVacSuccess(''), 3000);
  };

  const handleDownloadWorkCertificate = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text(currentCompany.name.toUpperCase(), 108, 25, { align: 'center' });

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(`RNC: ${currentCompany.rnc}  |  Registro Patronal TSS: ${currentCompany.tssId}`, 108, 31, { align: 'center' });
    doc.text(`${currentCompany.address}, ${currentCompany.city}  |  Tel: ${currentCompany.phone}`, 108, 36, { align: 'center' });

    doc.setDrawColor(203, 213, 225);
    doc.line(20, 42, 196, 42);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('A QUIEN PUEDA INTERESAR', 108, 60, { align: 'center' });
    doc.text('CERTIFICACIÓN DE TRABAJO', 108, 67, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const bodyText = `Por medio de la presente, hacemos constar que el(la) señor(a) ${currentEmp.firstName} ${currentEmp.lastName}, titular de la Cédula de Identidad y Electoral No. ${currentEmp.cedula}, labora de manera activa en nuestra empresa ${currentCompany.name} desde el día ${new Date(currentEmp.startDate).toLocaleDateString('es-DO', { year: 'numeric', month: 'long', day: 'numeric' })}, desempeñando la posición de ${currentEmp.position} en el departamento de ${currentEmp.department}.\n\nA la fecha de expedición de este documento, devenga un sueldo base mensual de ${formatDOP(currentEmp.baseSalary)} (${currentEmp.paymentFrequency.toLowerCase()}), con todas sus obligaciones de ley al día ante la Tesorería de la Seguridad Social (TSS).\n\nEsta certificación se expide a solicitud de la parte interesada para los fines legales que considere pertinentes, en la ciudad de Santo Domingo, República Dominicana, a los ${new Date().getDate()} días del mes de ${new Date().toLocaleDateString('es-DO', { month: 'long' })} del año ${new Date().getFullYear()}.`;

    doc.text(bodyText, 25, 82, { maxWidth: 166, lineHeightFactor: 1.6 });

    // Stamped signature
    doc.line(70, 190, 146, 190);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('DPTO. DE GESTIÓN HUMANA & NÓMINA', 108, 196, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.text(currentCompany.name, 108, 201, { align: 'center' });

    doc.save(`Certificacion_Laboral_${currentEmp.firstName}_${currentEmp.lastName}.pdf`);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Profile Card */}
      <div className="bg-gradient-to-r from-slate-900 via-navy-900 to-purple-950 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl text-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-brand-500 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg">
            {currentEmp.firstName[0]}{currentEmp.lastName[0]}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white">{currentEmp.firstName} {currentEmp.lastName}</h1>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                {currentEmp.status}
              </span>
            </div>
            <div className="text-xs text-purple-300 font-medium">
              {currentEmp.position} • {currentEmp.department}
            </div>
            <div className="text-xs text-slate-400 font-mono">
              Cédula: {formatCedula(currentEmp.cedula)} • NSS TSS: {currentEmp.nss}
            </div>
          </div>
        </div>

        <button
          onClick={handleDownloadWorkCertificate}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 transition-all self-start md:self-auto"
        >
          <Award className="w-4 h-4" />
          <span>Descargar Carta de Trabajo Oficial</span>
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1">
          <span className="text-xs text-slate-400 font-medium">Sueldo Base Quincenal</span>
          <div className="text-lg font-bold font-mono text-emerald-400">
            {formatDOP(currentEmp.baseSalary / 2)}
          </div>
          <span className="text-[10px] text-slate-400 block font-mono">Total Mes: {formatDOP(currentEmp.baseSalary)}</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1">
          <span className="text-xs text-slate-400 font-medium">Balance Vacaciones Disponibles</span>
          <div className="text-lg font-bold font-mono text-cyan-400">
            {currentEmp.vacationDaysAccrued - currentEmp.vacationDaysTaken} Días
          </div>
          <span className="text-[10px] text-slate-400 block">Acumuladas por ley: {currentEmp.vacationDaysAccrued} días</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1">
          <span className="text-xs text-slate-400 font-medium">Banco & Cuenta de Nómina</span>
          <div className="text-sm font-bold text-slate-200">
            {currentEmp.paymentMethod.replace(/_/g, ' ')}
          </div>
          <span className="text-[11px] text-slate-400 block font-mono">Cta: {currentEmp.bankAccountNumber || '7845129630'}</span>
        </div>
      </div>

      {/* Payslips & Vacation Request Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payslips History (2 Cols) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>Mis Volantes de Pago (Recibos Digitales)</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono">{myPayslips.length} Recibos</span>
          </div>

          {myPayslips.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No hay volantes de nómina procesados recientemente para su expediente.
            </div>
          ) : (
            <div className="space-y-2.5">
              {myPayslips.map(ps => (
                <div
                  key={ps.runId}
                  className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-slate-200">{ps.periodName}</div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      Fecha de Pago: {ps.paymentDate} • Devengado: {formatDOP(ps.item.grossEarnings)}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right font-mono">
                      <span className="text-[10px] text-slate-400 block">Neto Depositado:</span>
                      <span className="font-bold text-emerald-400 text-sm">{formatDOP(ps.item.netPay)}</span>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedPayslipItem(ps.item);
                        setSelectedPeriodName(ps.periodName);
                        setSelectedPaymentDate(ps.paymentDate);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-brand-300 font-medium transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Volante</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Request Vacations Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4 text-xs">
          <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-cyan-400" />
            <span>Solicitud de Vacaciones</span>
          </h2>

          <form onSubmit={handleRequestVacation} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Fecha Salida</label>
                <input
                  type="date"
                  required
                  value={vacStart}
                  onChange={e => setVacStart(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-medium mb-1">Fecha Retorno</label>
                <input
                  type="date"
                  required
                  value={vacEnd}
                  onChange={e => setVacEnd(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1">Días Hábiles</label>
              <input
                type="number"
                min="1"
                max={Math.max(1, currentEmp.vacationDaysAccrued - currentEmp.vacationDaysTaken)}
                value={vacDays}
                onChange={e => setVacDays(parseInt(e.target.value, 10) || 1)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono font-bold"
              />
            </div>

            {vacSuccess && (
              <div className="p-2.5 bg-emerald-950/60 border border-emerald-800/80 text-emerald-300 rounded-lg text-center font-semibold">
                {vacSuccess}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 font-bold text-white shadow-md transition-colors"
            >
              Enviar Solicitud a RRHH
            </button>
          </form>
        </div>
      </div>

      {/* Payslip Modal */}
      <PayslipModal
        isOpen={!!selectedPayslipItem}
        onClose={() => setSelectedPayslipItem(null)}
        item={selectedPayslipItem}
        periodName={selectedPeriodName}
        paymentDate={selectedPaymentDate}
      />
    </div>
  );
};
