(() => {
  const form = document.querySelector('#reserve-form');
  const status = document.querySelector('#form-status');
  const submit = form.querySelector('button[type="submit"]');
  const setStatus = (message, error = false) => {
    status.textContent = message;
    status.classList.toggle('error', error);
  };
  const endpoint = new URL('api/reserve', document.baseURI);
  let ready = false;
  async function checkAvailability() {
    submit.disabled = true;
    try {
      const response = await fetch(endpoint, { cache: 'no-store' });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (data.ready !== true) throw new Error();
      ready = true;
      submit.disabled = false;
    } catch {
      setStatus('The waitlist is not open yet. Please check back soon.', true);
    }
  }
  checkAvailability();
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!ready) return;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const full_name = String(data.get('full_name')).trim();
    const phone = String(data.get('phone')).trim();
    const email = String(data.get('email')).trim();
    if (full_name.length < 2) {
      setStatus('Please enter your full name.', true);
      form.elements.full_name.focus();
      return;
    }
    if (!/^[+\d\s().-]{7,30}$/.test(phone) || phone.replace(/\D/g, '').length < 7) {
      setStatus('Please enter a valid phone number, including your country code.', true);
      form.elements.phone.focus();
      return;
    }
    const params = new URLSearchParams(location.search);
    const campaign = {};
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
      if (params.has(key)) campaign[key] = params.get(key).slice(0, 200);
    }
    submit.disabled = true;
    setStatus('Joining the waitlist…');
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({full_name, phone, email, consent: data.get('consent') === 'on', website: data.get('website'), ...campaign})
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error(result.error || 'Unable to submit your request. Please try again.');
      form.reset();
      setStatus('You’re on the waitlist! We’ll contact you when the shipment is available.');
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({event:'reservation_complete',product:'kera_coffee_vegan'});
    } catch (error) {
      setStatus(error.message || 'Unable to submit your request. Please try again.', true);
    } finally {
      submit.disabled = false;
    }
  });
  document.querySelectorAll('[data-dialog]').forEach(button => button.addEventListener('click', () => document.getElementById(button.dataset.dialog).showModal()));
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  // Native range keeps pointer, touch and keyboard input accessible.
  const comparison = document.getElementById('hair-comparison');
  const comparisonRange = document.getElementById('comparison-range');
  if (comparison && comparisonRange) {
    const beforeLabel = comparison.querySelector('.label-before');
    const afterLabel = comparison.querySelector('.label-after');
    const updateComparison = () => {
      const value = Math.max(0, Math.min(100, Number(comparisonRange.value)));
      comparison.style.setProperty('--split', value + '%');
      // Each original panel stays proportional and scales only enough to cover
      // its allocated area, preventing the empty bands when it expands.
      comparison.style.setProperty('--before-scale', String(Math.max(1, value / (517 / 1254 * 100))));
      comparison.style.setProperty('--after-scale', String(Math.max(1, (100 - value) / (737 / 1254 * 100))));
      comparisonRange.setAttribute('aria-valuetext', Math.round(value) + ' percent before, ' + Math.round(100 - value) + ' percent after');
      beforeLabel.style.opacity = value < 26 ? '0' : '1';
      afterLabel.style.opacity = value > 74 ? '0' : '1';
    };
    comparisonRange.addEventListener('input', updateComparison);
    comparisonRange.addEventListener('keydown', (event) => {
      const steps = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1};
      if (!(event.key in steps)) return;
      event.preventDefault();
      comparisonRange.value = Math.max(0, Math.min(100, Number(comparisonRange.value) + steps[event.key]));
      updateComparison();
    });
    const reset = document.getElementById('comparison-reset');
    if (reset) reset.addEventListener('click', () => {
      comparisonRange.value = '41.23';
      updateComparison();
    });
    updateComparison();
  }
  const sticky = document.querySelector('.mobile-cta');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => sticky.classList.toggle('hidden', entries[0].isIntersecting), {threshold: .1});
    observer.observe(form);
  }
})();
