async function handleFormSubmit(event, endpoint, successMessage) {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  const body = Object.fromEntries(data.entries());

  const statusEl = form.querySelector('.form-status');
  try {
    const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Unable to submit form.');
    statusEl.textContent = successMessage;
    statusEl.className = 'form-status success';
    form.reset();
  } catch (error) {
    statusEl.textContent = error.message || 'Unable to submit form.';
    statusEl.className = 'form-status error';
  }
}

function renderPackages(packages, filter = 'all') {
  const list = document.querySelector('#package-list');
  if (!list) return;
  const visiblePackages = packages.filter((item) => filter === 'all' || item.title.toLowerCase().includes(filter));
  list.innerHTML = visiblePackages.length ? visiblePackages.map((item, index) => `<article class="package-card package-card-${index + 1}"><span class="card-number">0${index + 1}</span><p class="card-tag">${item.duration}</p><h3>${item.title}</h3><p>${item.description}</p><div class="package-meta"><span>${item.price}</span><a href="form.html?destination=${encodeURIComponent(item.title)}">View escape <span aria-hidden="true">→</span></a></div></article>`).join('') : '<p class="loading-message">No journeys match that mood yet.</p>';
}

async function loadPackages() {
  const list = document.querySelector('#package-list');
  if (!list) return;
  try {
    const response = await fetch('/api/packages');
    if (!response.ok) throw new Error('Could not load journeys.');
    const packages = await response.json();
    renderPackages(packages);
    document.querySelectorAll('.filter-button').forEach((button) => button.addEventListener('click', () => {
      document.querySelector('.filter-button.active')?.classList.remove('active');
      button.classList.add('active');
      renderPackages(packages, button.dataset.filter);
    }));
  } catch (error) {
    list.innerHTML = `<p class="loading-message">${error.message} Please try again soon.</p>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadPackages();
  const destinationField = document.querySelector('#destination');
  const selectedDestination = new URLSearchParams(window.location.search).get('destination');
  if (destinationField && selectedDestination) destinationField.value = selectedDestination;
  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (event) => handleFormSubmit(event, '/api/inquiry', 'Inquiry submitted. Thank you!'));
  }

  const bookingForm = document.querySelector('#booking-form');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (event) => handleFormSubmit(event, '/api/booking', 'Booking request sent. We will contact you soon!'));
  }
});
