# 🇩🇴 TrustPayHR — Suite de Recursos Humanos, Nómina TSS y Contabilidad NIIF para República Dominicana

Plataforma ERP moderna e integral adaptada al marco laboral (Ley 16-92) y tributario (DGII / TSS) de la República Dominicana.

![TrustPayHR Banner](https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80)

---

## 🚀 Características Principales

### 1. 🤖 Escáner Inteligente con IA (OCR de Fotos, Cámara y PDFs)
* Extracción automática de **RNC, NCF, Fecha, Subtotal, ITBIS 18%, Propina Legal 10% y Total**.
* Auto-clasificación para el **Formato 606 de la DGII** (Gastos de personal, arrendamientos, activos fijos, etc.).
* Detección de retenciones de **10% ISR y 100% ITBIS** en facturas de personas físicas.
* Asientos contables automáticos en el Libro Diario en 1 clic.

### 2. ⚡ Facturación Electrónica e-CF (Ley 32-23) & Comprobantes NCF
* Lector y decodificador de códigos QR oficial de la DGII para e-CF.
* Emisión y control de secuencias para **B01 (Crédito Fiscal), B02 (Consumo), B14 (Régimen Especial), B15 (Gubernamental), E31 y E32**.
* Generación de facturas en PDF con código QR y membrete corporativo.

### 3. 🇩🇴 Motor de Nómina Dominicana TSS & Retenciones ISR
* **Seguridad Social (TSS)** con topes de ley vigentes: SFS (3.04% / 7.09%), AFP (2.87% / 7.10%), SRL (1.20%), INFOTEP (1.00% / 0.50%).
* **Escala Progresiva de ISR (DGII)** con cálculo automático de retenciones.
* **Horas Extras**: Recargos de +35% (diurnas), +50% (nocturnas) y +100% (feriados).
* **Exportación SUIR (.txt)** de autodeterminación mensual listo para subir a la TSS.
* Volantes de pago oficiales en PDF con sello digital.

### 4. ⚖️ Calculadora de Liquidaciones Laborales (Ley 16-92)
* Cálculo de **Preaviso, Cesantía, Vacaciones no disfrutadas y Salario de Navidad (1/12)** con factor legal 23.83.
* Generador de **Acto Oficial de Finiquito y Descargo Laboral** en PDF.

### 5. 🏛️ Cumplimiento Tributario DGII & Contabilidad NIIF
* Generación de archivos **606 (Compras)** y **607 (Ventas)** en formato `.txt` para la Oficina Virtual.
* **Borrador de Declaración IT-1** con liquidación mensual de ITBIS.
* **Catálogo de Cuentas NIIF** dominicano (6 niveles).
* **Libro Diario** con partida doble balanceada, **Balance General, Estado de Resultados (P&L) y Balanza de Comprobación**.

### 6. 👥 Portal del Colaborador & Multi-Empresa
* Autoservicio para empleados: consulta de recibos de nómina, solicitud de vacaciones y **descarga de Carta de Trabajo Certificada**.
* Arquitectura multi-empresa con aislamiento total de datos y roles de usuario (Admin, Contador Outsourcing, RRHH, Empleado).

---

## 🛠️ Tecnologías Utilizadas

* **Frontend**: React 18, TypeScript, Tailwind CSS, Lucide Icons, Recharts.
* **Reportes & PDFs**: jsPDF, jspdf-autotable.
* **Build Tool**: Vite.
* **Despliegue**: Optimizado para Vercel / GitHub Pages.

---

## 📦 Instalación y Ejecución Local

```bash
# 1. Clonar el repositorio
git clone https://github.com/adandavid98/TrustPayHR.git
cd TrustPayHR

# 2. Instalar dependencias
npm install

# 3. Iniciar servidor de desarrollo
npm run dev

# 4. Construir para producción
npm run build
```

---

## 🌐 Despliegue en Vercel

1. Importar el repositorio `https://github.com/adandavid98/TrustPayHR` en [Vercel](https://vercel.com).
2. Framework Preset: `Vite`.
3. Build Command: `npm run build`.
4. Output Directory: `dist`.
5. ¡Listo! Vercel asignará un dominio `.vercel.app` o puedes conectar tu propio dominio personalizado.

---

Desarrollado para empresas, contadores externos y profesionales de gestión humana en República Dominicana 🇩🇴.
