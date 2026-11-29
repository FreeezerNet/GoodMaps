/** Builds the preferences form from the server's options and reads/writes its values. */
import { t } from './i18n.js';

const DEFAULTS = {
  city: 'Paris',
  accessibility: ['fauteuil'],
  interests: ['culture', 'patrimoine'],
  sensory: [],
  company: 'seul',
  budget: 'moyen',
  duration: 'demi_journee',
  useLocation: false,
};

function chip(group, value, text) {
  const label = document.createElement('label');
  label.className = 'chip';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.name = group;
  input.value = value;
  const span = document.createElement('span');
  span.textContent = text;
  label.append(input, span);
  return label;
}

export function buildForm(form, options) {
  form.querySelectorAll('.chips[data-group]').forEach((container) => {
    const group = container.dataset.group;
    container.replaceChildren(
      ...Object.entries(options[group]).map(([value, text]) => chip(group, value, text)),
    );
  });

  form.querySelectorAll('select[data-group]').forEach((select) => {
    const group = select.dataset.group;
    select.replaceChildren(
      ...Object.entries(options[group]).map(([value, text]) => new Option(text, value)),
    );
  });

  // "Aucun besoin particulier" is exclusive with the other accessibility needs.
  // (Bound once: buildForm runs again when the language changes.)
  if (form.dataset.wired) return;
  form.dataset.wired = 'true';
  form.addEventListener('change', (event) => {
    const input = event.target;
    if (input.name !== 'accessibility' || !input.checked) return;
    form.querySelectorAll('input[name="accessibility"]').forEach((other) => {
      if (input.value === 'aucun' ? other !== input : other.value === 'aucun') other.checked = false;
    });
  });
}

export function fillForm(form, prefs) {
  const values = { ...DEFAULTS, ...prefs };
  form.elements.city.value = values.city;
  form.elements.useLocation.checked = Boolean(values.useLocation);
  form.elements.company.value = values.company;
  form.elements.budget.value = values.budget;
  form.elements.duration.value = values.duration;
  for (const group of ['accessibility', 'interests', 'sensory']) {
    form.querySelectorAll(`input[name="${group}"]`).forEach((input) => {
      input.checked = (values[group] ?? []).includes(input.value);
    });
  }
}

const checkedValues = (form, group) =>
  [...form.querySelectorAll(`input[name="${group}"]:checked`)].map((i) => i.value);

/** Current values of the form, without validation. */
export function formValues(form) {
  return {
    city: form.elements.city.value.trim(),
    accessibility: checkedValues(form, 'accessibility'),
    interests: checkedValues(form, 'interests'),
    sensory: checkedValues(form, 'sensory'),
    company: form.elements.company.value,
    budget: form.elements.budget.value,
    duration: form.elements.duration.value,
    useLocation: form.elements.useLocation.checked,
  };
}

/** Returns `{ prefs }` or `{ error }` (client-side check; the server validates again). */
export function readForm(form) {
  const prefs = formValues(form);
  if (prefs.city.length < 2) return { error: t('form.errCity') };
  if (!prefs.accessibility.length) return { error: t('form.errAccessibility') };
  if (!prefs.interests.length) return { error: t('form.errInterests') };
  return { prefs };
}
