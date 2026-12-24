import { directionsUrl } from '../data/campus';
import site from '../data/site.json';

const KOCHI = 'Asia/Kolkata';
const SLOT_MINUTES = 30;
/** Saturday closes at 5 pm, so the last 30-minute visit starts at 4:30 pm. */
const SATURDAY_LAST_SLOT = '16:30';
const DAYS_SHOWN = 6;

/** Today's date (YYYY-MM-DD) and time (HH:MM) at the school. */
function schoolNow() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: KOCHI, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}
const asUtc = (date: string) => new Date(`${date}T00:00:00Z`);
const addDays = (date: string, n: number) => {
  const d = asUtc(date);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const weekday = (date: string) => asUtc(date).getUTCDay();
const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  asUtc(date).toLocaleDateString('en-IN', { ...options, timeZone: 'UTC' });
/** Closed on Sundays and on the holidays staff list in the CMS (Site info, Closed days). */
const isClosed = (date: string) => weekday(date) === 0 || (site.closedDates ?? []).includes(date);
const slotOpen = (date: string, slot: string) => {
  const now = schoolNow();
  if (date === now.date && slot <= now.time) return false;
  return !(weekday(date) === 6 && slot > SATURDAY_LAST_SLOT);
};

function element(tag: string, text = '', props: Record<string, string> = {}) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  for (const [key, value] of Object.entries(props)) node.setAttribute(key, value);
  return node;
}

function calendarLink(date: string, slot: string) {
  const start = new Date(`${date}T${slot}:00+05:30`);
  const end = new Date(start.getTime() + SLOT_MINUTES * 60_000);
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Visit The Little Graduates',
    dates: `${stamp(start)}/${stamp(end)}`,
    location: 'The Little Graduates, Kattayil Road, Near Kaloor, Elamakara, Kochi 682017',
  })}`;
}

function setupTour(form: HTMLFormElement) {
  const dateInput = form.elements.namedItem('visit_date') as HTMLInputElement;
  const dayBox = form.querySelector<HTMLElement>('[data-days]')!;
  const slots = [...form.querySelectorAll<HTMLInputElement>('[name="visit_slot"]')];
  const slotValues = slots.map((s) => s.value);
  const today = schoolNow().date;
  dateInput.min = today;

  const days: string[] = [];
  for (let i = 0; days.length < DAYS_SHOWN; i++) {
    const day = addDays(today, i);
    if (!isClosed(day) && slotValues.some((s) => slotOpen(day, s))) days.push(day);
  }
  const radios = days.map((day) => {
    const label = element('label');
    const input = element('input', '', { type: 'radio', name: 'day_choice', value: day }) as HTMLInputElement;
    const text = element('span');
    text.append(day === today ? 'Today' : format(day, { weekday: 'short' }), element('br'), format(day, { day: 'numeric', month: 'short' }));
    label.append(input, text);
    dayBox.append(label);
    input.addEventListener('change', () => { dateInput.value = day; refresh(); });
    return input;
  });

  function refresh() {
    const date = dateInput.value;
    for (const radio of radios) radio.checked = radio.value === date;
    for (const slot of slots) {
      slot.disabled = !!date && !slotOpen(date, slot.value);
      if (slot.disabled) slot.checked = false;
    }
    showError(form, 'visit_date', dateProblem(date, true));
  }
  dateInput.addEventListener('change', refresh);

  const wanted = new URLSearchParams(location.search).get('programme');
  const option = [...form.querySelectorAll<HTMLOptionElement>('option[data-id]')].find((o) => o.dataset.id === wanted);
  if (option) option.selected = true;
}

function dateProblem(date: string, allowEmpty = false) {
  if (!date) return allowEmpty ? '' : 'Choose a day for your visit.';
  if (date < schoolNow().date) return 'That day has passed. Please choose another.';
  if (weekday(date) === 0) return 'We’re closed on Sundays. Please choose another day.';
  if (isClosed(date)) return 'The school is closed that day. Please choose another.';
  return '';
}

function showError(form: HTMLFormElement, name: string, message: string) {
  const slot = form.querySelector<HTMLElement>(`[data-error-for="${name}"]`);
  if (slot) slot.textContent = message;
  form.querySelectorAll(`[name="${name}"]`).forEach((field) => {
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  });
}

function validate(form: HTMLFormElement, type: string) {
  const data = new FormData(form);
  const value = (name: string) => String(data.get(name) ?? '').trim();
  const problems: [string, string][] = [];
  if (type === 'tour') {
    problems.push(['visit_date', dateProblem(value('visit_date'))]);
    problems.push(['visit_slot', value('visit_slot') ? '' : 'Choose a time.']);
  }
  problems.push(['name', value('name') ? '' : 'Please tell us your name.']);
  problems.push(['phone', value('phone').replace(/\D/g, '').length >= 10 ? '' : 'Please enter a phone number with at least 10 digits.']);
  for (const [name, message] of problems) showError(form, name, message);
  const first = problems.find(([, message]) => message);
  if (first) form.querySelector<HTMLElement>(`[name="${first[0]}"]:not([disabled])`)?.focus();
  return !first;
}

function showDone(form: HTMLFormElement, done: HTMLElement, type: string, feesHtml?: string) {
  const data = new FormData(form);
  if (type === 'fees' && feesHtml) {
    done.innerHTML = feesHtml; // Our own markup, from api/inquiry.php.
  } else {
    done.className = 'form-done';
    if (type === 'tour') {
      const date = String(data.get('visit_date')), slot = String(data.get('visit_slot'));
      const time = form.querySelector<HTMLElement>('[name="visit_slot"]:checked + span')?.textContent ?? slot;
      const row = element('p', '', { class: 'btn-row' });
      row.append(
        element('a', 'Add to Google Calendar', { class: 'btn btn-pink', href: calendarLink(date, slot), target: '_blank', rel: 'noopener' }),
        element('a', 'Get directions', { class: 'btn btn-outline', href: directionsUrl, target: '_blank', rel: 'noopener' }),
      );
      done.replaceChildren(
        element('h2', 'Your visit is booked'),
        element('p', `${format(date, { weekday: 'long', day: 'numeric', month: 'long' })}, ${time}. We’ll send a WhatsApp confirmation shortly.`),
        row,
      );
    } else {
      done.replaceChildren(
        element('h2', 'Thank you'),
        element('p', type === 'fees' ? 'We’ll share the fee details with you shortly.' : 'We have your message and will get back to you within one business day.'),
      );
    }
  }
  form.hidden = true;
  form.style.display = 'none';
  done.hidden = false;
  document.querySelectorAll<HTMLElement>('[data-hide-when-done]').forEach((node) => { node.hidden = true; });
  done.focus({ preventScroll: true });
  done.scrollIntoView({ block: 'start' });
}

document.querySelectorAll<HTMLFormElement>('[data-lead-form]').forEach((form) => {
  const type = form.dataset.leadForm!;
  const done = document.querySelector<HTMLElement>(`[data-lead-done="${type}"]`)!;
  const button = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
  const problem = form.querySelector<HTMLElement>('.form-error')!;
  if (type === 'tour') setupTour(form);

  form.addEventListener('input', (e) => {
    const name = (e.target as HTMLInputElement).name;
    if (name && name !== 'visit_date' && name !== 'day_choice') showError(form, name, '');
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    problem.textContent = '';
    if (!validate(form, type)) return;
    button.disabled = true;
    button.textContent = type === 'fees' ? 'Opening…' : 'Sending…';
    try {
      const body = new FormData(form);
      body.delete('day_choice');
      const response = await fetch('/api/inquiry.php', { method: 'POST', body });
      const result = await response.json();
      if (result.ok) {
        window.gtag?.('event', 'generate_lead', { form_type: type });
        showDone(form, done, type, result.fees_html);
        return;
      }
      problem.textContent = result.error || 'Something went wrong. Please WhatsApp us instead.';
    } catch {
      problem.textContent = 'We couldn’t send this. Check your connection, or WhatsApp us instead.';
    }
    button.disabled = false;
    button.textContent = form.dataset.button!;
  });
});
