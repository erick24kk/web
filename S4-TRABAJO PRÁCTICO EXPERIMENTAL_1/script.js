/* ============================================================
   Formulario de Registro — script.js
   Validaciones del lado del cliente (sin librerías externas)
   ============================================================ */

'use strict';

/* ----------------------------------------------------------
   1. REGLAS DE VALIDACIÓN
   Cada campo define sus restricciones y mensajes de error.
   ---------------------------------------------------------- */
const RULES = {
  nombre: {
    required: true,
    min: 2,
    max: 50,
    pattern: /^[a-záéíóúüñA-ZÁÉÍÓÚÜÑ\s''-]+$/,
    msgs: {
      required: 'El nombre es obligatorio.',
      min:      'Debe tener al menos 2 caracteres.',
      pattern:  'Solo se permiten letras y espacios.',
    },
  },
  apellido: {
    required: true,
    min: 2,
    max: 50,
    pattern: /^[a-záéíóúüñA-ZÁÉÍÓÚÜÑ\s''-]+$/,
    msgs: {
      required: 'El apellido es obligatorio.',
      min:      'Al menos 2 caracteres.',
      pattern:  'Solo se permiten letras y espacios.',
    },
  },
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
    msgs: {
      required: 'El correo electrónico es obligatorio.',
      pattern:  'Formato inválido. Ej: usuario@dominio.com',
    },
  },
  telefono: {
    required: true,
    pattern: /^\+?[\d\s\-()\u00B7]{7,15}$/,
    msgs: {
      required: 'El teléfono es obligatorio.',
      pattern:  'Número no válido. Entre 7 y 15 dígitos.',
    },
  },
  fecha: {
    required: true,
    minAge: 13,
    maxAge: 120,
    msgs: {
      required: 'Selecciona tu fecha de nacimiento.',
      minAge:   'Debes tener al menos 13 años para registrarte.',
      maxAge:   'Fecha de nacimiento no válida.',
    },
  },
  pais: {
    required: true,
    msgs: {
      required: 'Selecciona un país.',
    },
  },
  password: {
    required: true,
    min: 8,
    msgs: {
      required: 'La contraseña es obligatoria.',
      min:      'Debe tener al menos 8 caracteres.',
      weak:     'Contraseña muy débil. Agrega mayúsculas, números o símbolos.',
    },
  },
  confirm: {
    required: true,
    msgs: {
      required: 'Confirma tu contraseña.',
      match:    'Las contraseñas no coinciden.',
    },
  },
  terminos: {
    required: true,
    msgs: {
      required: 'Debes aceptar los términos y condiciones.',
    },
  },
};

/* ----------------------------------------------------------
   2. HELPERS
   ---------------------------------------------------------- */

/** Obtiene el valor de un campo (texto o estado de checkbox). */
function getValue(id) {
  const el = document.getElementById(id);
  if (!el) return '';
  return el.type === 'checkbox' ? el.checked : el.value.trim();
}

/** Calcula la fortaleza de una contraseña (0–4). */
function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 8)            score++;
  if (/[A-Z]/.test(pw))          score++;
  if (/[0-9]/.test(pw))          score++;
  if (/[^A-Za-z0-9]/.test(pw))   score++;
  return score;
}

/** Calcula la edad a partir de una fecha ISO (YYYY-MM-DD). */
function calcAge(dateStr) {
  const dob  = new Date(dateStr);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age;
}

/* ----------------------------------------------------------
   3. UI DE FEEDBACK
   ---------------------------------------------------------- */

/**
 * Muestra u oculta el estado visual del campo.
 * @param {string} id   - id del input/select/textarea
 * @param {boolean} ok  - true = válido, false = error, null = neutro
 * @param {string} msg  - mensaje de error (vacío si ok)
 */
function setFieldStatus(id, ok, msg = '') {
  const el   = document.getElementById(id);
  const hint = document.getElementById('hint-' + id);
  if (!el || !hint) return;

  // Limpiar estados anteriores
  el.classList.remove('error', 'ok');
  hint.classList.remove('show', 'success');

  if (msg) {
    // Estado de error
    el.classList.add('error');
    hint.classList.add('show');
    hint.querySelector('span').textContent = msg;
    // Ícono de error (primer svg)
    const svg = hint.querySelector('svg');
    if (svg) svg.setAttribute('data-state', 'error');
  } else if (ok) {
    // Estado válido
    el.classList.add('ok');
    hint.classList.add('show', 'success');
    hint.querySelector('span').textContent = 'Correcto ✓';
  }
}

/** Actualiza la barra de fortaleza de la contraseña. */
function updateStrengthBar(pw) {
  const bar  = document.getElementById('strength-bar');
  const lbl  = document.getElementById('strength-lbl');
  const segs = ['seg1', 'seg2', 'seg3', 'seg4'];

  if (!pw) {
    bar.classList.remove('visible');
    lbl.textContent = '';
    segs.forEach(s => document.getElementById(s).className = 'seg');
    return;
  }

  const score  = passwordStrength(pw);
  const labels = ['', 'Muy débil', 'Débil', 'Buena', 'Fuerte'];

  bar.classList.add('visible');
  lbl.textContent = labels[score] || '';

  segs.forEach((segId, i) => {
    const seg = document.getElementById(segId);
    seg.className = 'seg' + (i < score ? ' s' + score : '');
  });
}

/* ----------------------------------------------------------
   4. VALIDACIÓN POR CAMPO
   ---------------------------------------------------------- */

/**
 * Valida un campo individual según sus reglas.
 * @returns {boolean} true si es válido.
 */
function validateField(id) {
  const rule = RULES[id];
  if (!rule) return true;

  const val = getValue(id);

  // Obligatorio
  if (rule.required && (val === '' || val === false)) {
    setFieldStatus(id, false, rule.msgs.required);
    return false;
  }

  // Si no es requerido y está vacío, pasa sin error
  if (!val && !rule.required) {
    setFieldStatus(id, null);
    return true;
  }

  // Longitud mínima
  if (rule.min && typeof val === 'string' && val.length < rule.min) {
    setFieldStatus(id, false, rule.msgs.min);
    return false;
  }

  // Longitud máxima
  if (rule.max && typeof val === 'string' && val.length > rule.max) {
    setFieldStatus(id, false, `Máximo ${rule.max} caracteres.`);
    return false;
  }

  // Patrón regex
  if (rule.pattern && !rule.pattern.test(val)) {
    setFieldStatus(id, false, rule.msgs.pattern);
    return false;
  }

  // Validación de edad
  if (id === 'fecha') {
    const age = calcAge(val);
    if (age > rule.maxAge) { setFieldStatus(id, false, rule.msgs.maxAge); return false; }
    if (age < rule.minAge) { setFieldStatus(id, false, rule.msgs.minAge); return false; }
  }

  // Fortaleza mínima de contraseña (al menos nivel 1)
  if (id === 'password') {
    if (passwordStrength(val) < 1) {
      setFieldStatus(id, false, rule.msgs.weak);
      return false;
    }
  }

  // Confirmación de contraseña
  if (id === 'confirm') {
    if (val !== getValue('password')) {
      setFieldStatus(id, false, rule.msgs.match);
      return false;
    }
  }

  setFieldStatus(id, true);
  return true;
}

/* ----------------------------------------------------------
   5. EVENTOS EN TIEMPO REAL
   ---------------------------------------------------------- */
const TEXT_FIELDS = ['nombre', 'apellido', 'email', 'telefono', 'fecha', 'pais', 'password', 'confirm'];

TEXT_FIELDS.forEach(id => {
  const el = document.getElementById(id);
  if (!el) return;

  // Validar al perder el foco
  el.addEventListener('blur', () => validateField(id));

  // Revalidar en tiempo real solo si ya tiene un error marcado
  el.addEventListener('input', () => {
    if (el.classList.contains('error')) validateField(id);

    // Actualizar barra de fortaleza siempre que cambie la contraseña
    if (id === 'password') updateStrengthBar(el.value.trim());

    // Si el campo "confirmar" ya tiene error y se cambia la contraseña, revalidar
    if (id === 'password') {
      const confirmEl = document.getElementById('confirm');
      if (confirmEl && confirmEl.classList.contains('error')) validateField('confirm');
    }
  });
});

// Checkbox de términos
document.getElementById('terminos').addEventListener('change', () => validateField('terminos'));

/* ----------------------------------------------------------
   6. TOGGLE MOSTRAR / OCULTAR CONTRASEÑA
   ---------------------------------------------------------- */
document.getElementById('toggle-pw').addEventListener('click', function () {
  const pwInput = document.getElementById('password');
  const svg     = this.querySelector('svg');

  if (pwInput.type === 'password') {
    pwInput.type = 'text';
    // Ojo tachado
    svg.innerHTML = `
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    `;
    this.setAttribute('aria-label', 'Ocultar contraseña');
  } else {
    pwInput.type = 'password';
    // Ojo normal
    svg.innerHTML = `
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    `;
    this.setAttribute('aria-label', 'Mostrar contraseña');
  }
});

/* ----------------------------------------------------------
   7. CONTADOR DE CARACTERES
   ---------------------------------------------------------- */
document.getElementById('comentarios').addEventListener('input', function () {
  const count = this.value.length;
  const span  = document.querySelector('#char-count span');
  span.textContent = `${count} / 300 caracteres`;
});

/* ----------------------------------------------------------
   8. ENVIAR FORMULARIO
   ---------------------------------------------------------- */
document.getElementById('btn-submit').addEventListener('click', function () {
  const fields  = ['nombre', 'apellido', 'email', 'telefono', 'fecha', 'pais', 'password', 'confirm', 'terminos'];
  let allValid  = true;

  // Validar todos los campos
  fields.forEach(id => {
    if (!validateField(id)) allValid = false;
  });

  if (allValid) {
    // ------ Aquí iría la llamada real al servidor (fetch / axios) ------
    // Ejemplo: await fetch('/api/register', { method: 'POST', body: formData });

    const toast = document.getElementById('toast');
    toast.classList.add('show');
    this.disabled = true;

    // Ocultar toast después de 4 s
    setTimeout(() => toast.classList.remove('show'), 4000);
  } else {
    // Scroll al primer campo con error
    const firstError = document.querySelector('.error');
    if (firstError) {
      firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstError.focus();
    }
  }
});

/* ----------------------------------------------------------
   9. LIMPIAR FORMULARIO
   ---------------------------------------------------------- */
document.getElementById('btn-reset').addEventListener('click', function () {
  // Limpiar inputs de texto
  TEXT_FIELDS.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.value = '';
      el.classList.remove('error', 'ok');
    }
  });

  // Limpiar checkboxes
  document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);

  // Limpiar hints
  document.querySelectorAll('.hint').forEach(h => {
    h.classList.remove('show', 'success');
    const span = h.querySelector('span');
    if (span) span.textContent = '';
  });

  // Restaurar contador y barra de fortaleza
  document.querySelector('#char-count span').textContent = '0 / 300 caracteres';
  document.getElementById('comentarios').value = '';
  updateStrengthBar('');

  // Re-habilitar botón de envío
  document.getElementById('btn-submit').disabled = false;

  // Ocultar toast si estaba visible
  document.getElementById('toast').classList.remove('show');
});
