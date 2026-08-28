/**
 * Validates a Dominican Republic Cédula (11 digits) using the official Modulo 10 (Luhn) algorithm.
 * Example format: "001-1234567-8" or "00112345678"
 */
export function validateCedulaDR(cedula: string): { isValid: boolean; message: string } {
  if (!cedula) return { isValid: false, message: 'La cédula es requerida' };
  
  // Clean digits
  const clean = cedula.replace(/[^0-9]/g, '');
  
  if (clean.length !== 11) {
    return { isValid: false, message: 'La cédula debe contener exactamente 11 dígitos' };
  }
  
  if (/^(\d)\1+$/.test(clean)) {
    return { isValid: false, message: 'Cédula con dígitos idénticos inválida' };
  }
  
  const multipliers = [1, 2, 1, 2, 1, 2, 1, 2, 1, 2];
  let sum = 0;
  
  for (let i = 0; i < 10; i++) {
    let mult = parseInt(clean[i], 10) * multipliers[i];
    if (mult >= 10) {
      mult = Math.floor(mult / 10) + (mult % 10);
    }
    sum += mult;
  }
  
  const checkDigit = (10 - (sum % 10)) % 10;
  const lastDigit = parseInt(clean[10], 10);
  
  if (checkDigit === lastDigit) {
    return { isValid: true, message: 'Cédula válida' };
  } else {
    return { isValid: false, message: 'Dígito verificador de cédula no coincide (Algoritmo Módulo 10)' };
  }
}

/**
 * Validates a Dominican Republic RNC (9 digits for corporations or 11 digits for physical person).
 */
export function validateRncDR(rnc: string): { isValid: boolean; type: 'JURIDICA' | 'FISICA' | 'INVALID'; message: string } {
  if (!rnc) return { isValid: false, type: 'INVALID', message: 'El RNC es requerido' };
  
  const clean = rnc.replace(/[^0-9]/g, '');
  
  if (clean.length === 11) {
    const cedulaCheck = validateCedulaDR(clean);
    return {
      isValid: cedulaCheck.isValid,
      type: cedulaCheck.isValid ? 'FISICA' : 'INVALID',
      message: cedulaCheck.isValid ? 'RNC Persona Física válido' : cedulaCheck.message
    };
  }
  
  if (clean.length === 9) {
    const weights = [7, 9, 8, 6, 5, 4, 3, 2];
    let sum = 0;
    for (let i = 0; i < 8; i++) {
      sum += parseInt(clean[i], 10) * weights[i];
    }
    const remainder = sum % 11;
    let checkDigit = 0;
    if (remainder === 0) checkDigit = 2;
    else if (remainder === 1) checkDigit = 1;
    else checkDigit = 11 - remainder;
    
    const lastDigit = parseInt(clean[8], 10);
    if (checkDigit === lastDigit) {
      return { isValid: true, type: 'JURIDICA', message: 'RNC Persona Jurídica válido' };
    } else {
      return { isValid: false, type: 'INVALID', message: 'Dígito verificador de RNC inválido' };
    }
  }
  
  return { isValid: false, type: 'INVALID', message: 'El RNC debe tener 9 dígitos (Sociedad) u 11 dígitos (Persona Física)' };
}

/**
 * Format string as standard DR Cédula: 001-1234567-8
 */
export function formatCedula(cedula: string): string {
  const clean = cedula.replace(/[^0-9]/g, '');
  if (clean.length !== 11) return cedula;
  return `${clean.slice(0, 3)}-${clean.slice(3, 10)}-${clean.slice(10)}`;
}

/**
 * Format string as standard DR RNC: 1-31-89745-2 or Persona Física
 */
export function formatRNC(rnc: string): string {
  const clean = rnc.replace(/[^0-9]/g, '');
  if (clean.length === 9) {
    return `${clean.slice(0, 1)}-${clean.slice(1, 3)}-${clean.slice(3, 8)}-${clean.slice(8)}`;
  }
  if (clean.length === 11) {
    return formatCedula(clean);
  }
  return rnc;
}
