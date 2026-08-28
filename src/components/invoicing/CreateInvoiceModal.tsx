import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { NcfType, Invoice, InvoiceItem } from '../../types/invoice';
import { TrustPayDatabase } from '../../services/db';
import { formatDOP } from '../../utils/currencyFormatter';
import { X, Plus, Trash2, Receipt, ShieldCheck } from 'lucide-react';

interface CreateInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateInvoiceModal: React.FC<CreateInvoiceModalProps> = ({ isOpen, onClose }) => {
  const { currentCompany } = useAuth();
  const { addInvoice, ncfSequences } = useData();

  const [ncfType, setNcfType] = useState<NcfType>('B01');
  const [clientName, setClientName] = useState('');
  const [clientRnc, setClientRnc] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<'TRANSFERENCIA' | 'EFECTIVO' | 'TARJETA' | 'CREDITO'>('TRANSFERENCIA');
  const [autoPostJournal, setAutoPostJournal] = useState(true);

  const [items, setItems] = useState<InvoiceItem[]>([
    {
      id: '1',
      description: 'Servicio de Consultoría y Soporte Especializado',
      quantity: 1,
      unitPrice: 50000,
      itbisRate: 0.18,
      itbisAmount: 9000,
      total: 59000,
    }
  ]);

  if (!isOpen) return null;

  const updateItem = (index: number, field: keyof InvoiceItem, val: any) => {
    const updated = [...items];
    (updated[index] as any)[field] = val;

    const qty = updated[index].quantity;
    const price = updated[index].unitPrice;
    const rate = updated[index].itbisRate;
    
    const sub = qty * price;
    const itb = sub * rate;
    updated[index].itbisAmount = itb;
    updated[index].total = sub + itb;

    setItems(updated);
  };

  const addItem = () => {
    setItems([
      ...items,
      {
        id: Date.now().toString(),
        description: '',
        quantity: 1,
        unitPrice: 0,
        itbisRate: 0.18,
        itbisAmount: 0,
        total: 0,
      }
    ]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const subtotal = items.reduce((s, i) => s + (i.quantity * i.unitPrice), 0);
  const totalItbis = items.reduce((s, i) => s + i.itbisAmount, 0);
  const total = subtotal + totalItbis;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !clientRnc) return;

    // Get next NCF
    const ncf = TrustPayDatabase.getNextNcf(currentCompany.id, ncfType);
    const invoiceNum = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newInv: Invoice = {
      id: 'inv_' + Date.now().toString(36),
      companyId: currentCompany.id,
      invoiceNumber: invoiceNum,
      ncf,
      ncfType,
      clientRnc,
      clientName,
      clientEmail,
      date,
      dueDate,
      items,
      subtotal,
      totalItbis,
      total,
      paymentMethod,
      status: paymentMethod === 'CREDITO' ? 'PENDIENTE' : 'PAGADA',
      securityCode: ncfType.startsWith('E') ? Math.random().toString(36).slice(2, 8).toUpperCase() : undefined,
      createdAt: new Date().toISOString(),
    };

    addInvoice(newInv, autoPostJournal);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full p-5 sm:p-6 shadow-2xl text-slate-100 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-600/20 text-teal-400 flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold">Emitir Factura con Comprobante Fiscal DGII</h3>
              <p className="text-xs text-slate-400">Generación de NCF / e-CF con cálculo de ITBIS 18%</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs flex-1 overflow-y-auto pr-1">
          {/* NCF Type & Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
            <div>
              <label className="block text-slate-400 font-medium mb-1">Tipo de Comprobante</label>
              <select
                value={ncfType}
                onChange={e => setNcfType(e.target.value as NcfType)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 font-semibold"
              >
                <option value="B01">B01 - Crédito Fiscal</option>
                <option value="B02">B02 - Consumo Final</option>
                <option value="B14">B14 - Regímenes Especiales</option>
                <option value="B15">B15 - Gubernamental</option>
                <option value="E31">E31 - e-CF Factura Electrónica</option>
                <option value="E32">E32 - e-CF Consumo</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1">Fecha Emisión</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1">Vencimiento</label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1">Forma de Pago</label>
              <select
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100"
              >
                <option value="TRANSFERENCIA">Transferencia Bancaria</option>
                <option value="EFECTIVO">Efectivo</option>
                <option value="TARJETA">Tarjeta de Crédito</option>
                <option value="CREDITO">A Crédito (30 días)</option>
              </select>
            </div>
          </div>

          {/* Client Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-400 font-medium mb-1">RNC o Cédula Cliente</label>
              <input
                type="text"
                required
                placeholder="1-01-00000-0"
                value={clientRnc}
                onChange={e => setClientRnc(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 font-mono focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-medium mb-1">Razón Social / Cliente</label>
              <input
                type="text"
                required
                placeholder="Nombre del Cliente o Empresa"
                value={clientName}
                onChange={e => setClientName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100 focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 font-medium mb-1">Correo Electrónico (Para envío)</label>
              <input
                type="email"
                placeholder="facturacion@cliente.do"
                value={clientEmail}
                onChange={e => setClientEmail(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-slate-100"
              />
            </div>
          </div>

          {/* Items Table */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-300">Detalle de Bienes y Servicios</span>
              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-1 text-brand-400 hover:text-brand-300 font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Línea</span>
              </button>
            </div>

            <div className="border border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                  <tr>
                    <th className="p-2.5">Descripción</th>
                    <th className="p-2.5 text-center w-20">Cant.</th>
                    <th className="p-2.5 text-right w-28">Precio (RD$)</th>
                    <th className="p-2.5 text-center w-24">ITBIS</th>
                    <th className="p-2.5 text-right w-28">Total</th>
                    <th className="p-2.5 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-900/60 font-mono text-[11px]">
                  {items.map((it, idx) => (
                    <tr key={it.id}>
                      <td className="p-2 font-sans">
                        <input
                          type="text"
                          required
                          placeholder="Descripción del producto o servicio..."
                          value={it.description}
                          onChange={e => updateItem(idx, 'description', e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100 text-xs"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <input
                          type="number"
                          min="1"
                          value={it.quantity}
                          onChange={e => updateItem(idx, 'quantity', parseFloat(e.target.value) || 1)}
                          className="w-16 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-center text-slate-100"
                        />
                      </td>
                      <td className="p-2 text-right">
                        <input
                          type="number"
                          step="10"
                          value={it.unitPrice}
                          onChange={e => updateItem(idx, 'unitPrice', parseFloat(e.target.value) || 0)}
                          className="w-24 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
                        />
                      </td>
                      <td className="p-2 text-center font-sans">
                        <select
                          value={it.itbisRate}
                          onChange={e => updateItem(idx, 'itbisRate', parseFloat(e.target.value))}
                          className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100 text-xs"
                        >
                          <option value="0.18">18%</option>
                          <option value="0.16">16%</option>
                          <option value="0">Exento</option>
                        </select>
                      </td>
                      <td className="p-2 text-right font-bold text-slate-200">
                        {formatDOP(it.total)}
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          className="text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals Box */}
          <div className="flex justify-end">
            <div className="w-64 bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1.5 font-mono text-xs">
              <div className="flex justify-between text-slate-400">
                <span>SUBTOTAL:</span>
                <span>{formatDOP(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>ITBIS (18%):</span>
                <span>{formatDOP(totalItbis)}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-800 font-bold text-slate-100 text-sm">
                <span>TOTAL A PAGAR:</span>
                <span className="text-emerald-400">{formatDOP(total)}</span>
              </div>
            </div>
          </div>

          {/* Auto Journal Entry Toggle */}
          <div className="flex items-center justify-between p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-400" />
              <span className="text-slate-300">
                Generar automáticamente el asiento contable en <strong>Libro Diario</strong> (Ventas, ITBIS por Pagar y Bancos/CxC).
              </span>
            </div>
            <input
              type="checkbox"
              checked={autoPostJournal}
              onChange={e => setAutoPostJournal(e.target.checked)}
              className="w-4 h-4 rounded text-brand-600"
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
              className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 font-bold text-white shadow-lg shadow-teal-600/30 transition-colors"
            >
              Emitir Factura con NCF
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
