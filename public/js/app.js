async function handleFormSubmit(event, endpoint, successMessage) {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const body = Object.fromEntries(data.entries());

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  const result = await response.json();
  const statusEl = form.querySelector('.form-status');
  if (response.ok) {
    statusEl.textContent = successMessage;
    statusEl.className = 'form-status success';
    form.reset();
  } else {
    statusEl.textContent = result.error || 'Unable to submit form.';
    statusEl.className = 'form-status error';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (event) => handleFormSubmit(event, '/api/inquiry', 'Inquiry submitted. Thank you!'));
  }

  const bookingForm = document.querySelector('#booking-form');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (event) => handleFormSubmit(event, '/api/booking', 'Booking request sent. We will contact you soon!'));
  }
});
