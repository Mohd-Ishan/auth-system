export const cn = (...classes) => classes.filter(Boolean).join(' ');

/**
 * Maps backend field-level errors (from express-validator) into the shape
 * react-hook-form's setError expects.
 */
export function applyServerFieldErrors(errors, setError) {
  errors.forEach((e) => {
    if (e.field) {
      setError(e.field, { type: 'server', message: e.message });
    }
  });
}
