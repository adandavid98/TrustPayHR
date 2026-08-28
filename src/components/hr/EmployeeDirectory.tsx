import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { EmployeeFormModal } from './EmployeeFormModal';
import { Employee } from '../../types/employee';
import { formatDOP } from '../../utils/currencyFormatter';
import { formatCedula } from '../../utils/cedulaValidator';
import { 
  Users, 
  UserPlus, 
  Search, 
  Edit3, 
  Trash2, 
  CreditCard, 
  Building2, 
  ShieldCheck, 
  Calendar,
  Phone,
  Mail
} from 'lucide-react';

export const EmployeeDirectory: React.FC = () => {
  const { currentCompany } = useAuth();
  const { employees, deleteEmployee } = useData();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  const departments = ['ALL', ...Array.from(new Set(employees.map(e => e.department)))];

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = `${emp.firstName} ${emp.lastName} ${emp.cedula} ${emp.code}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === 'ALL' || emp.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  const handleEdit = (emp: Employee) => {
    setEditingEmployee(emp);
    setShowModal(true);
  };

  const handleCreate = () => {
    setEditingEmployee(null);
    setShowModal(true);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2.5">
            <Users className="w-6 h-6 text-brand-400" />
            <span>Expediente Digital de Colaboradores</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Registro laboral, salarios base, Cédula dominicana, NSS TSS y cuentas de nómina
          </p>
        </div>

        <button
          onClick={handleCreate}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-lg shadow-brand-600/30 transition-all active:scale-95"
        >
          <UserPlus className="w-4 h-4" />
          <span>Registrar Colaborador</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Buscar por nombre, cédula o código..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 font-medium shrink-0">Departamento:</span>
          <select
            value={selectedDept}
            onChange={e => setSelectedDept(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {departments.map(d => (
              <option key={d} value={d}>{d === 'ALL' ? 'Todos los Departamentos' : d}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Employees Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredEmployees.map(emp => (
          <div
            key={emp.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4 hover:border-slate-700 transition-all flex flex-col justify-between"
          >
            <div>
              {/* Header Badge */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-brand-700 to-brand-500 flex items-center justify-center text-white font-bold text-sm shadow">
                    {emp.firstName[0]}{emp.lastName[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-100">{emp.firstName} {emp.lastName}</h3>
                    <div className="text-[11px] text-brand-400 font-medium">{emp.position}</div>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                  {emp.status}
                </span>
              </div>

              {/* Details List */}
              <div className="mt-4 space-y-2 text-xs font-mono text-[11px] bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-sans text-[10px]">CÉDULA:</span>
                  <span className="text-slate-200">{formatCedula(emp.cedula)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-sans text-[10px]">NSS TSS:</span>
                  <span className="text-slate-200">{emp.nss}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-sans text-[10px]">DEPARTAMENTO:</span>
                  <span className="text-slate-200 font-sans">{emp.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-sans text-[10px]">BANCO NÓMINA:</span>
                  <span className="text-slate-200 font-sans">{emp.paymentMethod.replace(/_/g, ' ')}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-800">
                  <span className="text-slate-400 font-sans text-[10px]">SUELDO BASE:</span>
                  <span className="text-emerald-400 font-bold font-mono">{formatDOP(emp.baseSalary)}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs">
              <span className="text-[10px] text-slate-400 font-mono">Ingreso: {emp.startDate}</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleEdit(emp)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                  title="Editar expediente"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`¿Está seguro de eliminar el expediente de ${emp.firstName}?`)) {
                      deleteEmployee(emp.id);
                    }
                  }}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-slate-400 hover:text-rose-300 transition-colors"
                  title="Eliminar colaborador"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Form Modal */}
      <EmployeeFormModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        employeeToEdit={editingEmployee}
      />
    </div>
  );
};
