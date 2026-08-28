import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Employee, ContractType, PayrollFrequency, PaymentMethod, EmployeeStatus } from '../../types/employee';
import { validateCedulaDR, formatCedula } from '../../utils/cedulaValidator';
import { X, UserPlus, Check, AlertCircle } from 'lucide-react';

interface EmployeeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  employeeToEdit?: Employee | null;
}

export const EmployeeFormModal: React.FC<EmployeeFormModalProps> = ({
  isOpen,
  onClose,
  employeeToEdit,
}) => {
  const { currentCompany } = useAuth();
  const { addOrUpdateEmployee, employees } = useData();

  const [code, setCode] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [cedula, setCedula] = useState('');
  const [nss, setNss] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('Tecnología e Innovación');
  const [position, setPosition] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [contractType, setContractType] = useState<ContractType>('INDEFINIDO');
  const [baseSalary, setBaseSalary] = useState(45000);
  const [paymentFrequency, setPaymentFrequency] = useState<PayrollFrequency>('QUINCENAL');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('BANCO_POPULAR');
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [status, setStatus] = useState<EmployeeStatus>('ACTIVO');
  const [address, setAddress] = useState('');

  // Real-time Cédula check
  const [cedulaValidation, setCedulaValidation] = useState({ isValid: false, message: '' });

  useEffect(() => {
    if (employeeToEdit) {
      setCode(employeeToEdit.code);
      setFirstName(employeeToEdit.firstName);
      setLastName(employeeToEdit.lastName);
      setCedula(employeeToEdit.cedula);
      setNss(employeeToEdit.nss);
      setEmail(employeeToEdit.email);
      setPhone(employeeToEdit.phone);
      setDepartment(employeeToEdit.department);
      setPosition(employeeToEdit.position);
      setStartDate(employeeToEdit.startDate);
      setContractType(employeeToEdit.contractType);
      setBaseSalary(employeeToEdit.baseSalary);
      setPaymentFrequency(employeeToEdit.paymentFrequency);
      setPaymentMethod(employeeToEdit.paymentMethod);
      setBankAccountNumber(employeeToEdit.bankAccountNumber || '');
      setStatus(employeeToEdit.status);
      setAddress(employeeToEdit.address || '');
      setCedulaValidation(validateCedulaDR(employeeToEdit.cedula));
    } else {
      setCode(`EMP-${(employees.length + 1).toString().padStart(3, '0')}`);
      setFirstName('');
      setLastName('');
      setCedula('');
      setNss('');
      setEmail('');
      setPhone('(809) ');
      setPosition('');
      setBaseSalary(45000);
      setBankAccountNumber('');
      setStatus('ACTIVO');
      setAddress('');
      setCedulaValidation({ isValid: false, message: '' });
    }
  }, [employeeToEdit, employees.length]);

  if (!isOpen) return null;

  const handleCedulaChange = (val: string) => {
    setCedula(val);
    if (val.replace(/[^0-9]/g, '').length >= 11) {
      const check = validateCedulaDR(val);
      setCedulaValidation(check);
      if (check.isValid) {
        setCedula(formatCedula(val));
      }
    } else {
      setCedulaValidation({ isValid: false, message: 'La cédula debe contener 11 dígitos' });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !cedula) return;

    const emp: Employee = {
      id: employeeToEdit ? employeeToEdit.id : 'emp_' + Date.now().toString(36),
      companyId: currentCompany.id,
      code,
      firstName,
      lastName,
      cedula,
      nss: nss || Math.floor(100000000 + Math.random() * 900000000).toString(),
      email: email || `${firstName.toLowerCase()}.${lastName.toLowerCase()}@empresa.do`,
      phone,
      department,
      position: position || 'Especialista',
      startDate,
      contractType,
      baseSalary: Number(baseSalary),
      paymentFrequency,
      paymentMethod,
      bankAccountNumber,
      status,
      vacationDaysAccrued: employeeToEdit ? employeeToEdit.vacationDaysAccrued : 14,
      vacationDaysTaken: employeeToEdit ? employeeToEdit.vacationDaysTaken : 0,
      address,
    };

    addOrUpdateEmployee(emp);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl text-slate-100 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand-600/20 text-brand-400 flex items-center justify-center">
              <UserPlus className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold">
              {employeeToEdit ? 'Editar Expediente de Colaborador' : 'Registrar Nuevo Colaborador (Expediente Digital)'}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs flex-1 overflow-y-auto pr-1">
          {/* General info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-400 font-medium mb-1">Código de Empleado</label>
              <input
                type="text"
                value={code}
                onChange={e => setCode(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-medium mb-1">Nombres</label>
              <input
                type="text"
                required
                placeholder="Juan Carlos"
                value={firstName}
                onChange={e => setFirstName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-medium mb-1">Apellidos</label>
              <input
                type="text"
                required
                placeholder="Pérez Gómez"
                value={lastName}
                onChange={e => setLastName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
          </div>

          {/* Cédula & TSS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-slate-400 font-medium">Cédula de Identidad (11 Dígitos)</label>
                {cedula && (
                  <span className={`text-[10px] font-bold ${cedulaValidation.isValid ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {cedulaValidation.isValid ? '✓ Válida (Módulo 10)' : '✕ Inválida'}
                  </span>
                )}
              </div>
              <input
                type="text"
                required
                placeholder="001-1234567-8"
                value={cedula}
                onChange={e => handleCedulaChange(e.target.value)}
                className={`w-full bg-slate-800 border rounded-lg px-3 py-2 font-mono text-slate-100 ${
                  cedula
                    ? cedulaValidation.isValid
                      ? 'border-emerald-500/80 focus:ring-emerald-500'
                      : 'border-rose-500/80 focus:ring-rose-500'
                    : 'border-slate-700'
                }`}
              />
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1">Número de Seguridad Social (NSS TSS)</label>
              <input
                type="text"
                placeholder="109845213"
                value={nss}
                onChange={e => setNss(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono"
              />
            </div>
          </div>

          {/* Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-400 font-medium mb-1">Correo Electrónico</label>
              <input
                type="email"
                placeholder="juan.perez@empresa.do"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-medium mb-1">Teléfono / WhatsApp</label>
              <input
                type="text"
                placeholder="(809) 555-0100"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
          </div>

          {/* Job & Salary Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-400 font-medium mb-1">Departamento</label>
              <select
                value={department}
                onChange={e => setDepartment(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              >
                <option value="Tecnología e Innovación">Tecnología e Innovación</option>
                <option value="Finanzas y Contabilidad">Finanzas y Contabilidad</option>
                <option value="Ventas y Mercadeo">Ventas y Mercadeo</option>
                <option value="Operaciones & Soporte">Operaciones & Soporte</option>
                <option value="Gestión Humana">Gestión Humana</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 font-medium mb-1">Cargo / Puesto</label>
              <input
                type="text"
                placeholder="Ingeniero de Software"
                value={position}
                onChange={e => setPosition(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-medium mb-1">Fecha de Ingreso</label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
          </div>

          {/* Compensation & Bank */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-400 font-medium mb-1">Sueldo Base Mensual (RD$)</label>
              <input
                type="number"
                step="100"
                value={baseSalary}
                onChange={e => setBaseSalary(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-emerald-400 font-bold font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-medium mb-1">Método de Pago</label>
              <select
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value as any)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              >
                <option value="BANCO_POPULAR">Banco Popular Dominicano</option>
                <option value="BANRESERVAS">Banreservas</option>
                <option value="BHD">Banco BHD</option>
                <option value="SCOTIABANK">Scotiabank</option>
                <option value="APAP">Asociación Popular (APAP)</option>
                <option value="CHEQUE">Cheque</option>
                <option value="EFECTIVO">Efectivo</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 font-medium mb-1">No. Cuenta de Nómina</label>
              <input
                type="text"
                placeholder="7845129630"
                value={bankAccountNumber}
                onChange={e => setBankAccountNumber(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-400 font-medium mb-1">Dirección Residencial</label>
            <input
              type="text"
              placeholder="C/ Principal No. 12, Gazcue, Santo Domingo"
              value={address}
              onChange={e => setAddress(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 font-bold text-white transition-colors"
            >
              {employeeToEdit ? 'Guardar Cambios' : 'Crear Expediente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
