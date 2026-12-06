document.querySelectorAll('form[data-booking-inquiry]').forEach((form) => {
  const status = form.querySelector('[role="status"]');
  const button = form.querySelector('button[type="submit"]');
  const email = form.querySelector('[data-booking-email]');
  const subject = 'New 8B Production Booking Inquiry';
  const fields = {
    name: 'Name',
    email: 'Email',
    phone: 'Phone',
    shoot_type: 'Shoot type',
    preferred_date: 'Preferred date',
    location: 'Location',
    budget: 'Budget',
    referral_source: 'Referral source',
    vision: 'Project details'
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;

    const data = new FormData(form);
    const body = Object.entries(fields)
      .map(([name, label]) => [label, String(data.get(name) ?? '').trim()])
      .filter(([, value]) => value)
      .map(([label, value]) => label + ': ' + value)
      .join('\r\n');
    email.href = 'mailto:booking@8bproduction.com?subject=' +
      encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    button.disabled = true;
    status.textContent = 'Sending your inquiry…';

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const endpoint = new URL(form.action);
      endpoint.pathname = '/ajax' + endpoint.pathname;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new URLSearchParams(data),
        signal: controller.signal
      });
      if (!response.ok) throw new Error('Booking endpoint unavailable');
      const result = await response.json();
      if (result.success !== true && result.success !== 'true') {
        throw new Error('Form provider did not accept the inquiry');
      }
      form.reset();
      email.href = 'mailto:booking@8bproduction.com?subject=' + encodeURIComponent(subject);
      status.textContent = 'Your inquiry was submitted. We’ll follow up by email.';
    } catch {
      status.textContent = 'We couldn’t confirm your submission. Your details are still here. Use “Email us directly” to open an email with your inquiry filled in.';
    } finally {
      clearTimeout(timeout);
      button.disabled = false;
    }
  });
});
