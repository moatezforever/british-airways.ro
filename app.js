const FLIGHTS_KEY = 'northstar.flights.v1';
const BOOKINGS_KEY = 'northstar.bookings.v1';
const CREW_KEY = 'northstar.flightCrew.v1';
const STAFF_KEY = 'northstar.staff.v1';
const HOST_KEY = 'northstar.host.v1';
const CREW_POSITIONS = [
  { id: 'flightdeck', label: 'Flightdeck', limit: 2 },
  { id: 'cabin-crew', label: 'Cabin crew', limit: null },
  { id: 'ground-crew', label: 'Ground crew', limit: null }
];
const HUBS = [
  { city: 'London Heathrow', code: 'LHR', summary: 'British Airways’ principal London hub and the centre of its global network.' },
  { city: 'London Gatwick', code: 'LGW', summary: 'British Airways’ second London hub, serving year-round and seasonal routes.' }
];
// Destinations are grouped by country; ~ marks seasonal routes and ! marks announced future routes.
const DESTINATION_GROUPS = [
  ['Albania', 'Tirana'],
  ['Algeria', 'Algiers'],
  ['Antigua and Barbuda', "St. John's"],
  ['Argentina', 'Buenos Aires'],
  ['Aruba', 'Oranjestad'],
  ['Australia', 'Melbourne!; Sydney'],
  ['Austria', 'Innsbruck~; Graz; Salzburg; Vienna'],
  ['Bahamas', 'Nassau'],
  ['Bahrain', 'Manama'],
  ['Barbados', 'Bridgetown'],
  ['Belgium', 'Brussels'],
  ['Bermuda', 'Hamilton'],
  ['Brazil', 'Rio de Janeiro; São Paulo'],
  ['Bulgaria', 'Sofia'],
  ['Canada', 'Montreal; Toronto; Vancouver'],
  ['Cayman Islands', 'George Town'],
  ['Chile', 'Santiago'],
  ['Costa Rica', 'San José'],
  ['Croatia', 'Dubrovnik; Split~'],
  ['Cyprus', 'Larnaca; Paphos~'],
  ['Czech Republic', 'Prague'],
  ['Denmark', 'Billund; Copenhagen'],
  ['Dominican Republic', 'Punta Cana'],
  ['Egypt', 'Cairo; Sharm El Sheikh'],
  ['Finland', 'Helsinki; Ivalo~'],
  ['France', 'Bastia~; Bordeaux; Chambéry~; Figari~; Grenoble~; Lyon; Marseille; Montpellier~; Nice; Paris; Quimper~; Toulouse'],
  ['Georgia', 'Tbilisi'],
  ['Germany', 'Berlin; Cologne~; Düsseldorf; Frankfurt; Hamburg; Hanover; Munich; Nuremberg~'],
  ['Ghana', 'Accra'],
  ['Gibraltar', 'Gibraltar'],
  ['Greece', 'Athens; Chania~; Corfu~; Kalamata~; Kefalonia~; Kos~; Mykonos~; Preveza~; Rhodes~; Santorini~; Skiathos~; Thessaloniki~; Zakynthos~'],
  ['Grenada', "St. George's"],
  ['Guernsey', 'Guernsey'],
  ['Guyana', 'Georgetown'],
  ['Hong Kong', 'Hong Kong'],
  ['Hungary', 'Budapest'],
  ['Iceland', 'Reykjavík'],
  ['India', 'Bengaluru; Chennai; Delhi; Hyderabad; Mumbai'],
  ['Ireland', 'Dublin'],
  ['Israel', 'Tel Aviv'],
  ['Italy', 'Bari~; Bologna; Brindisi~; Cagliari~; Catania; Florence; Milan; Naples; Olbia~; Palermo~; Perugia~; Pisa; Rimini; Rome; Salerno; Turin; Venice; Verona'],
  ['Jamaica', 'Kingston'],
  ['Japan', 'Tokyo'],
  ['Jersey', 'Jersey'],
  ['Jordan', 'Amman'],
  ['Kenya', 'Nairobi'],
  ['Kuwait', 'Kuwait City'],
  ['Luxembourg', 'Luxembourg City'],
  ['Malaysia', 'Kuala Lumpur'],
  ['Maldives', 'Malé~'],
  ['Malta', 'Valletta'],
  ['Mauritius', 'Mauritius'],
  ['Mexico', 'Cancún; Mexico City'],
  ['Morocco', 'Agadir; Marrakesh; Rabat'],
  ['Montenegro', 'Tivat~'],
  ['Netherlands', 'Amsterdam; Rotterdam'],
  ['Nigeria', 'Abuja; Lagos'],
  ['Norway', 'Bergen!; Oslo; Tromsø~'],
  ['Pakistan', 'Islamabad'],
  ['Poland', 'Kraków; Warsaw'],
  ['Portugal', 'Faro; Funchal; Lisbon; Porto'],
  ['Qatar', 'Doha'],
  ['Romania', 'Bucharest'],
  ['Saint Kitts and Nevis', 'Basseterre'],
  ['Saint Lucia', 'Saint Lucia'],
  ['Saudi Arabia', 'Riyadh'],
  ['Singapore', 'Singapore'],
  ['Slovenia', 'Ljubljana~'],
  ['South Africa', 'Cape Town; Johannesburg'],
  ['Spain', 'Alicante; Barcelona; Fuerteventura; Ibiza~; Lanzarote; Las Palmas~; Madrid; Málaga; Menorca~; Palma de Mallorca; San Sebastián~; Tenerife; Valencia'],
  ['Sri Lanka', 'Colombo~'],
  ['Sweden', 'Gothenburg; Stockholm'],
  ['Switzerland', 'Geneva; Zurich'],
  ['Switzerland, France and Germany', 'Basel / Mulhouse'],
  ['Tanzania', 'Kilimanjaro!; Zanzibar!'],
  ['Thailand', 'Bangkok'],
  ['Trinidad and Tobago', 'Port of Spain; Scarborough'],
  ['Turkey', 'Antalya~; Bodrum~; Dalaman~; Istanbul; İzmir~'],
  ['Turks and Caicos Islands', 'Providenciales'],
  ['United Arab Emirates', 'Abu Dhabi; Dubai'],
  ['United Kingdom', 'Aberdeen; Belfast; Edinburgh; Glasgow; Inverness; Manchester; Newcastle upon Tyne; Southampton~'],
  ['United States', 'Atlanta; Austin; Baltimore; Boston; Chicago; Cincinnati; Dallas; Denver; Houston; Las Vegas; Los Angeles; Miami; Nashville; New Orleans; New York City; Newark; Orlando; Philadelphia; Phoenix; Pittsburgh; Portland, Oregon; St. Louis~; San Diego; San Francisco; Seattle; Tampa; Washington, D.C.']
];
const BA_DESTINATIONS = DESTINATION_GROUPS.flatMap(([country, cities]) => cities.split('; ').map((entry) => {
  const marker = entry.slice(-1);
  const city = marker === '~' || marker === '!' ? entry.slice(0, -1) : entry;
  return {
    city,
    country,
    status: marker === '~' ? 'Seasonal' : marker === '!' ? 'Upcoming' : 'Year-round'
  };
}));

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const readStore = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch (error) {
    console.error(`Could not read ${key} from local storage.`, error);
    toast('Saved data could not be read. Clear this site’s storage and try again.');
    return fallback;
  }
};
const writeStore = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Could not save ${key} to local storage.`, error);
    toast('Could not save changes in this browser. Check available storage.');
    return false;
  }
};
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const normalizeText = (value) => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('en-GB');
const toast = (message) => {
  const element = $('#toast');
  element.textContent = message;
  element.classList.add('visible');
  window.setTimeout(() => element.classList.remove('visible'), 2600);
};
const validRobloxUsername = (username) => /^[A-Za-z0-9_]{3,20}$/.test(username);
const hashPassword = async (password) => {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error('Secure password hashing is not available in this browser.');
  }
  const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
};

const checkStaffCode = async (code) => {
  let response;
  try {
    response = await fetch('/api/staff-sign-in', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    });
  } catch (error) {
    console.error('Could not reach the staff sign-in service.', error);
    return 'Could not check the staff code. Check your connection and try again.';
  }
  if (response.ok) return '';
  if (response.status === 400 || response.status === 401) return 'That staff code is not correct. Please try again.';
  if (response.status === 429) return 'Too many attempts. Wait a minute and try again.';
  return 'Staff sign-in is unavailable right now. Please try again later.';
};

let activeView = 'book';
let authMode = 'staff';
let bookingName = '';
let selectedFlight = null;
let selectedSeat = null;

function setView(view) {
  activeView = view;
  document.body.classList.toggle('staff-view', view === 'staff');
  $$('[data-panel]').forEach((panel) => { panel.hidden = panel.dataset.panel !== view; });
  $$('.nav-link, .booking-tab').forEach((button) => {
    const active = button.dataset.view === view;
    button.classList.toggle('active', active);
    if (button.classList.contains('booking-tab')) {
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
  });
  $('.main-nav').classList.remove('open');
  $('.menu-toggle').setAttribute('aria-expanded', 'false');
  if (view === 'flights') renderFlights();
  if (view === 'destinations') renderDestinations();
  if (view === 'staff') renderStaff();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getFlights() {
  const flights = readStore(FLIGHTS_KEY, []);
  return Array.isArray(flights) ? flights : [];
}

function getBookings() {
  const bookings = readStore(BOOKINGS_KEY, []);
  return Array.isArray(bookings) ? bookings : [];
}

function getCrewAssignments() {
  const assignments = readStore(CREW_KEY, []);
  return Array.isArray(assignments) ? assignments : [];
}

function formatDeparture(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value || 'To be confirmed');
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  }).format(date);
}

function renderFlights() {
  const flights = getFlights();
  const list = $('#flight-list');
  if (!flights.length) {
    list.innerHTML = '<div class="empty-state"><div><div class="empty-state-mark" aria-hidden="true">✳</div><h3>No flights on the board just yet.</h3><p>Our hosts are planning the next journey. Check back soon.</p></div></div>';
    return;
  }
  list.innerHTML = flights.map((flight) => {
    const seatsLeft = Math.max(0, Number(flight.capacity) - getBookings().filter((booking) => booking.flightId === flight.id).length);
    return `<article class="flight-card">
      <div><span class="flight-number">${escapeHtml(flight.number)}</span><div class="flight-destination"><strong>${escapeHtml(flight.destination)}</strong><small>From ${escapeHtml(flight.origin)}</small></div></div>
      <div class="flight-detail"><strong>${escapeHtml(flight.aircraft)}</strong><small>Aircraft</small></div>
      <div class="flight-detail"><strong>${seatsLeft} seats available</strong><small>${escapeHtml(formatDeparture(flight.date))}</small></div>
      <button class="primary-button" type="button" data-book-flight="${escapeHtml(flight.id)}">Book this flight <span aria-hidden="true">→</span></button>
    </article>`;
  }).join('');
  $$('[data-book-flight]', list).forEach((button) => button.addEventListener('click', () => {
    setView('book');
    $('#booking-form').scrollIntoView({ behavior: 'smooth', block: 'center' });
    $('#traveller-name').focus();
    bookingName = $('#traveller-name').value.trim();
    if (validRobloxUsername(bookingName)) {
      $('#booking-workflow').hidden = false;
      showFlightChoices(button.dataset.bookFlight);
    } else {
      $('#booking-workflow').hidden = true;
      toast('Enter a valid Roblox username to continue.');
    }
  }));
}

function renderDestinations() {
  const flights = getFlights();
  const hostedDestinations = new Map();
  flights.forEach((flight) => {
    const code = String(flight.destinationAirport || '').toUpperCase();
    if (code && !hostedDestinations.has(code)) {
      hostedDestinations.set(code, {
        city: flight.destination,
        code,
        summary: flight.description || `A new destination on the ${flight.number} route.`,
        origin: flight.origin
      });
    }
  });
  const officialCities = new Set(BA_DESTINATIONS.map((destination) => normalizeText(destination.city)));
  const hostedByCity = new Map(Array.from(hostedDestinations.values(), (destination) => [
    normalizeText(destination.city),
    destination
  ]));
  const destinationCards = BA_DESTINATIONS.map((destination) => {
    const hosted = hostedByCity.get(normalizeText(destination.city));
    const status = destination.status === 'Upcoming' ? 'Scheduled' : destination.status;
    const description = destination.status === 'Upcoming'
      ? `New British Airways service planned to ${destination.city}, ${destination.country}.`
      : destination.status === 'Seasonal'
        ? `Seasonal British Airways service to ${destination.city}, ${destination.country}.`
        : `British Airways service to ${destination.city}, ${destination.country}.`;
    const searchText = [destination.city, destination.country, status, hosted && hosted.origin].filter(Boolean).join(' ');
    return `
      <article class="destination-card" data-search="${escapeHtml(normalizeText(searchText))}">
        <span class="destination-code">${escapeHtml(destination.country)} · ${escapeHtml(status.toUpperCase())}</span>
        <h3>${escapeHtml(destination.city)}</h3>
        <p>${escapeHtml(description)}</p>
        ${hosted ? `<div class="destination-hub">ROLEPLAY FLIGHT · FROM ${escapeHtml(hosted.origin.toUpperCase())}</div>` : ''}
      </article>`;
  });
  const communityCards = Array.from(hostedDestinations.values())
    .filter((destination) => !officialCities.has(normalizeText(destination.city)))
    .map((destination) => `
      <article class="destination-card" data-search="${escapeHtml(normalizeText(`${destination.city} ${destination.origin} community`))}">
        <span class="destination-code">COMMUNITY FLIGHT · ${escapeHtml(destination.code)}</span>
        <h3>${escapeHtml(destination.city)}</h3>
        <p>${escapeHtml(destination.summary)}</p>
        <div class="destination-hub">FROM ${escapeHtml(destination.origin.toUpperCase())}</div>
      </article>`);

  $('#destination-list').innerHTML = [
    ...HUBS.map((hub) => `
      <article class="destination-card hub-card" data-search="${escapeHtml(normalizeText(`${hub.city} ${hub.code} London hub`))}">
        <span class="destination-code">LONDON HUB · ${escapeHtml(hub.code)}</span>
        <h3>${escapeHtml(hub.city)}</h3>
        <p>${escapeHtml(hub.summary)}</p>
      </article>`),
    ...destinationCards,
    ...communityCards
  ].join('');

  renderDestinationSearch();
  renderRouteMap(Array.from(hostedDestinations.values()));
}

function renderDestinationSearch() {
  const query = normalizeText($('#destination-search').value.trim());
  let matches = 0;
  $$('.destination-card[data-search]').forEach((card) => {
    const visible = card.dataset.search.includes(query);
    card.hidden = !visible;
    if (visible) matches += 1;
  });
  $('#destination-count').textContent = query
    ? `${matches} ${matches === 1 ? 'match' : 'matches'}`
    : `${BA_DESTINATIONS.length} destinations · ${HUBS.length} London hubs`;
  $('#destination-empty').hidden = matches > 0;
}

function renderRouteMap(destinations) {
  const routes = $('#map-routes');
  const markers = $('#map-markers');
  const labels = $('#map-labels');
  const londonHubs = [
    { name: 'HEATHROW · LHR', code: 'LHR', x: 370, y: 141 },
    { name: 'GATWICK · LGW', code: 'LGW', x: 380, y: 158 }
  ];
  const svgElement = (name, attributes, text) => {
    const element = document.createElementNS('http://www.w3.org/2000/svg', name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, String(value)));
    if (text) element.textContent = text;
    return element;
  };
  routes.replaceChildren();
  markers.replaceChildren();
  labels.replaceChildren();
  londonHubs.forEach((hub) => {
    markers.append(svgElement('circle', { cx: hub.x, cy: hub.y, r: 6, class: 'map-dot hub' }));
    labels.append(svgElement('text', { x: hub.x + 10, y: hub.y - 7, class: 'map-hub-label' }, hub.name));
  });
  destinations.forEach((destination, index) => {
    const hub = destination.origin && destination.origin.toLowerCase().includes('gatwick')
      ? londonHubs[1]
      : londonHubs[0];
    const x = 95 + ((index * 173 + 103) % 520);
    const y = 77 + ((index * 97 + 65) % 230);
    routes.append(svgElement('path', {
      d: `M ${hub.x} ${hub.y} Q ${(hub.x + x) / 2} ${Math.min(hub.y, y) - 30} ${x} ${y}`,
      class: 'route-line'
    }));
    markers.append(svgElement('circle', { cx: x, cy: y, r: 5, class: 'map-dot' }));
    labels.append(svgElement('text', { x: Math.min(x + 9, 644), y: y - 8 }, destination.code));
  });
  $('#map-empty').hidden = destinations.length > 0;
  $('#route-map-description').textContent = destinations.length
    ? `Schematic roleplay routes from London Heathrow and Gatwick to ${destinations.map((destination) => `${destination.city} (${destination.code})`).join(', ')}. Not to scale.`
    : 'The map shows roleplay routes from London Heathrow and Gatwick when a host publishes flights. The destination directory is listed below.';
}

function updateBookingStep(step) {
  $$('.booking-steps .step').forEach((item) => item.classList.toggle('active', Number(item.dataset.step) === step));
}

function showFlightChoices(preferredId = '') {
  const flights = getFlights();
  const bookings = getBookings();
  const available = flights.filter((flight) => bookings.filter((booking) => booking.flightId === flight.id).length < Number(flight.capacity));
  const workflow = $('#booking-workflow');
  const ticket = $('#ticket-result');
  ticket.hidden = true;
  workflow.hidden = false;
  selectedFlight = null;
  selectedSeat = null;
  updateBookingStep(2);
  if (!available.length) {
    workflow.innerHTML = '<p class="workflow-title">No flights are available right now.</p><p class="section-note">The flight board is empty or every seat is taken. Please check back later.</p><button class="text-button" type="button" id="change-traveller">← Change Roblox username</button>';
    $('#change-traveller').addEventListener('click', returnToBookingForm);
    return;
  }
  workflow.innerHTML = `<button class="text-button" type="button" id="change-traveller">← Change Roblox username</button>
    <h3 class="workflow-title">Choose your flight, ${escapeHtml(bookingName)}.</h3>${available.map((flight) => `
    <article class="available-flight">
      <div><strong>${escapeHtml(flight.number)} · ${escapeHtml(flight.destination)}</strong><small>${escapeHtml(flight.origin)} &nbsp;·&nbsp; ${escapeHtml(formatDeparture(flight.date))} &nbsp;·&nbsp; ${escapeHtml(flight.aircraft)}</small></div>
      <button class="primary-button" type="button" data-select-flight="${escapeHtml(flight.id)}">Choose flight <span aria-hidden="true">→</span></button>
    </article>`).join('')}`;
  $$('[data-select-flight]', workflow).forEach((button) => {
    if (button.dataset.selectFlight === preferredId) button.classList.add('preferred-flight');
    button.addEventListener('click', () => showSeats(button.dataset.selectFlight));
  });
  $('#change-traveller').addEventListener('click', returnToBookingForm);
}

function returnToBookingForm() {
  $('#booking-form').hidden = false;
  $('#booking-workflow').hidden = true;
  $('#ticket-result').hidden = true;
  updateBookingStep(1);
  $('#traveller-name').focus();
}

function showSeats(flightId) {
  const flight = getFlights().find((item) => item.id === flightId);
  if (!flight) {
    toast('That flight is no longer available. Please choose another.');
    showFlightChoices();
    return;
  }
  const taken = new Set(getBookings().filter((booking) => booking.flightId === flightId).map((booking) => booking.seat));
  const capacity = Math.max(1, Math.min(Number(flight.capacity) || 12, 48));
  const seatLabels = Array.from({ length: capacity }, (_, index) => `${Math.floor(index / 6) + 1}${String.fromCharCode(65 + index % 6)}`);
  selectedFlight = flight;
  selectedSeat = null;
  updateBookingStep(3);
  const workflow = $('#booking-workflow');
  workflow.innerHTML = `<button class="text-button" type="button" id="back-to-flights">← Back to flights</button>
    <h3 class="workflow-title">Choose your seat on ${escapeHtml(flight.number)}.</h3>
    <div class="seat-legend"><span><i></i> Available</span><span><i class="taken-key"></i> Taken</span><span><i class="selected-key"></i> Your seat</span></div>
    <div class="seat-grid" aria-label="Available seats">${seatLabels.map((seat) => `<button type="button" class="seat${taken.has(seat) ? ' taken' : ''}" data-seat="${seat}" aria-label="Seat ${seat}${taken.has(seat) ? ', taken' : ''}" ${taken.has(seat) ? 'disabled' : ''}>${seat}</button>`).join('')}</div>
    <div class="workflow-actions"><span id="seat-selection-label" class="section-note">Select an available seat</span><button id="confirm-seat" class="primary-button" type="button" disabled>Confirm booking <span aria-hidden="true">→</span></button></div>`;
  $('#back-to-flights').addEventListener('click', () => showFlightChoices());
  $$('.seat:not(.taken)', workflow).forEach((button) => button.addEventListener('click', () => {
    $$('.seat', workflow).forEach((seat) => seat.classList.remove('selected'));
    button.classList.add('selected');
    selectedSeat = button.dataset.seat;
    $('#seat-selection-label').textContent = `Seat ${selectedSeat} selected`;
    $('#confirm-seat').disabled = false;
  }));
  $('#confirm-seat').addEventListener('click', confirmBooking);
}

function confirmBooking() {
  if (!selectedFlight || !selectedSeat || !bookingName) return;
  const bookings = getBookings();
  if (bookings.some((booking) => booking.flightId === selectedFlight.id && booking.seat === selectedSeat)) {
    toast('That seat has just been taken. Please choose another.');
    showSeats(selectedFlight.id);
    return;
  }
  const booking = {
    id: `NS${Date.now().toString().slice(-7)}`,
    flightId: selectedFlight.id,
    flightNumber: selectedFlight.number,
    destination: selectedFlight.destination,
    origin: selectedFlight.origin,
    destinationAirport: selectedFlight.destinationAirport || selectedFlight.destination,
    reference: `BA${Date.now().toString().slice(-7)}`,
    originCode: selectedFlight.origin.toLowerCase().includes('gatwick') ? 'LGW' : 'LHR',
    date: selectedFlight.date,
    aircraft: selectedFlight.aircraft,
    name: bookingName,
    seat: selectedSeat
  };
  bookings.push(booking);
  if (!writeStore(BOOKINGS_KEY, bookings)) {
    bookings.pop();
    return;
  }
  $('#booking-workflow').hidden = true;
  $('#ticket-result').hidden = false;
  $('#ticket-result').innerHTML = `<h3 class="workflow-title">You're on your way, ${escapeHtml(booking.name)}.</h3>
    <div class="ticket" role="group" aria-label="Booking confirmation ticket">
      <div class="ticket-main"><div class="ticket-brand">BRITISH AIRWAYS · ROBLOX ROLEPLAY</div>
        <div class="ticket-route"><div class="ticket-airport">${escapeHtml(booking.originCode || booking.origin.slice(0, 3).toUpperCase())}<small>${escapeHtml(booking.origin.toUpperCase())}</small></div><span class="ticket-plane" aria-hidden="true">✈</span><div class="ticket-airport">${escapeHtml(booking.destinationAirport.slice(0, 3).toUpperCase())}<small>${escapeHtml(booking.destination.toUpperCase())}</small></div></div>
        <div class="ticket-meta"><div><small>PASSENGER</small><strong>${escapeHtml(booking.name)}</strong></div><div><small>FLIGHT</small><strong>${escapeHtml(booking.flightNumber)}</strong></div><div><small>DATE & TIME</small><strong>${escapeHtml(formatDeparture(booking.date))}</strong></div></div>
      </div>
      <div class="ticket-side"><small>BOOKING REF</small><strong>${escapeHtml(booking.reference)}</strong><small>SEAT</small><strong>${escapeHtml(booking.seat)}</strong><small>AIRCRAFT</small><strong>${escapeHtml(booking.aircraft)}</strong></div>
    </div><p class="ticket-confirmation">✓ &nbsp; Booking confirmed. Your seat is reserved.</p>
    <div class="workflow-actions"><button id="book-another" class="text-button" type="button">Book another flight</button><button id="view-flight-board" class="text-button" type="button">View flight board →</button></div>`;
  updateBookingStep(3);
  $('#book-another').addEventListener('click', resetBooking);
  $('#view-flight-board').addEventListener('click', () => setView('flights'));
  toast('Your flight is booked.');
}

function resetBooking() {
  $('#booking-form').reset();
  $('#booking-form').hidden = false;
  $('#booking-workflow').hidden = true;
  $('#ticket-result').hidden = true;
  updateBookingStep(1);
  bookingName = '';
}

function setAuthMode(mode) {
  authMode = mode;
  $$('.auth-tab').forEach((tab) => {
    const active = tab.dataset.auth === mode;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  $('#staff-form').hidden = mode !== 'staff';
  $('#host-form').hidden = mode !== 'host';
  $('#staff-message').textContent = '';
  syncHostSetup();
}

function syncHostSetup() {
  const host = readStore(HOST_KEY, null);
  const setup = !host;
  $('#host-setup-fields').hidden = !setup;
  $('#host-login-fields').hidden = setup;
  $('#host-intro').textContent = setup ? 'Create the first host profile for this browser.' : 'Hosts can publish new flights for the community.';
  $('#host-form button[type="submit"]').innerHTML = setup ? 'Create host account <span aria-hidden="true">→</span>' : 'Host sign in <span aria-hidden="true">→</span>';
}

function renderStaffFlightBoard(session) {
  const flights = getFlights();
  const board = $('#staff-flight-list');
  if (!flights.length) {
    board.innerHTML = '<div class="staff-flight-empty"><h4>No hosted flights yet.</h4><p>Flights will appear here when the host publishes one.</p></div>';
    return;
  }

  const assignments = getCrewAssignments();
  board.innerHTML = flights.map((flight) => {
    const flightAssignments = assignments.filter((assignment) => assignment
      && String(assignment.flightId) === String(flight.id)
      && CREW_POSITIONS.some((position) => position.id === assignment.position)
      && typeof assignment.username === 'string');
    const currentAssignment = flightAssignments.find((assignment) => normalizeText(assignment.username) === normalizeText(session.roblox || session.name));
    const positions = CREW_POSITIONS.map((position) => {
      const members = new Map();
      flightAssignments.filter((assignment) => assignment.position === position.id)
        .forEach((assignment) => members.set(normalizeText(assignment.username), assignment.username));
      const names = Array.from(members.values());
      const full = position.limit !== null && names.length >= position.limit;
      const isCurrent = currentAssignment && currentAssignment.position === position.id;
      const alreadyAssigned = Boolean(currentAssignment && !isCurrent);
      const action = isCurrent ? 'Leave position' : alreadyAssigned ? 'Already assigned' : full ? 'Full' : `Join ${position.label}`;
      const disabled = !isCurrent && (alreadyAssigned || full);
      const count = position.limit === null
        ? `${names.length} signed up · Unlimited`
        : `${names.length} of ${position.limit} places`;
      return `<section class="crew-position">
        <div class="crew-position-heading"><h4>${escapeHtml(position.label)}</h4><span>${count}</span></div>
        ${names.length
          ? `<ul class="crew-member-list">${names.map((name) => `<li>${escapeHtml(name)}</li>`).join('')}</ul>`
          : '<p class="crew-empty">No one has joined yet.</p>'}
        <button class="crew-position-action${isCurrent ? ' assigned' : ''}" type="button" data-crew-flight="${escapeHtml(flight.id)}" data-crew-position="${escapeHtml(position.id)}" ${disabled ? 'disabled' : ''}>${escapeHtml(action)}</button>
      </section>`;
    }).join('');
    const assignmentNote = currentAssignment
      ? `<p class="staff-assignment-note">You are signed up for ${escapeHtml(CREW_POSITIONS.find((position) => position.id === currentAssignment.position).label)} on this flight.</p>`
      : '';
    return `<article class="staff-flight-card">
      <div class="staff-flight-summary">
        <div><span class="staff-flight-number">${escapeHtml(flight.number)}</span><h4>${escapeHtml(flight.destination)}</h4></div>
        <p>${escapeHtml(flight.origin)} · ${escapeHtml(formatDeparture(flight.date))} · ${escapeHtml(flight.aircraft)}</p>
      </div>
      ${assignmentNote}
      <div class="crew-position-list">${positions}</div>
    </article>`;
  }).join('');
}

function setStaffTab(tabName) {
  $$('.staff-hub-tab', $('#staff-session')).forEach((tab) => {
    const active = tab.dataset.staffTab === tabName;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  $$('.staff-hub-panel', $('#staff-session')).forEach((panel) => {
    panel.hidden = panel.id !== `staff-${tabName}-panel`;
  });
}

function toggleCrewPosition(flightId, positionId) {
  const session = readStore(STAFF_KEY, null);
  const position = CREW_POSITIONS.find((item) => item.id === positionId);
  const flight = getFlights().find((item) => String(item.id) === String(flightId));
  const username = session && String(session.roblox || session.name || '').trim();
  if (!session || !username || !position || !flight) {
    toast('That flight or crew position is no longer available.');
    renderStaff();
    return;
  }

  const assignments = getCrewAssignments();
  const person = normalizeText(username);
  const currentAssignment = assignments.find((assignment) => assignment
    && String(assignment.flightId) === String(flightId)
    && normalizeText(assignment.username || '') === person);
  if (currentAssignment) {
    if (currentAssignment.position !== positionId) {
      toast('You already have a position on this flight. Leave it before joining another.');
      return;
    }
    const remainingAssignments = assignments.filter((assignment) => !(assignment
      && String(assignment.flightId) === String(flightId)
      && normalizeText(assignment.username || '') === person));
    if (!writeStore(CREW_KEY, remainingAssignments)) return;
    renderStaff();
    toast(`You left ${position.label}.`);
    return;
  }

  if (position.limit !== null) {
    const members = new Set(assignments
      .filter((assignment) => assignment
        && String(assignment.flightId) === String(flightId)
        && assignment.position === positionId
        && typeof assignment.username === 'string')
      .map((assignment) => normalizeText(assignment.username)));
    if (members.size >= position.limit) {
      toast('The flightdeck is full. It has room for two crew members.');
      renderStaff();
      return;
    }
  }

  assignments.push({ flightId: String(flightId), position: positionId, username });
  if (!writeStore(CREW_KEY, assignments)) return;
  renderStaff();
  toast(`You joined ${position.label}.`);
}

function renderStaff() {
  const session = readStore(STAFF_KEY, null);
  const host = readStore(HOST_KEY, null);
  $('#staff-message').textContent = '';
  $('#staff-auth').hidden = Boolean(session);
  $('#staff-session').hidden = !session;
  if (!session) {
    syncHostSetup();
    return;
  }
  const isHost = session.role === 'host'
    && host
    && String(session.discord).toLowerCase() === String(host.discord).toLowerCase()
    && String(session.roblox).toLowerCase() === String(host.roblox).toLowerCase();
  // Staff sessions saved before the staff code was introduced must sign in again.
  if ((session.role === 'host' && !isHost) || (session.role !== 'host' && !session.codeVerified)) {
    localStorage.removeItem(STAFF_KEY);
    renderStaff();
    return;
  }
  $('#staff-session').innerHTML = `<div class="signed-in-head"><div><h3>Welcome, ${escapeHtml(session.roblox || session.name)}.</h3><p>${isHost ? `Host · ${escapeHtml(session.discord)}` : `Staff · ${escapeHtml(session.discord)}`}</p></div><button class="sign-out" id="sign-out" type="button">Sign out</button></div>
    <div class="staff-hub-tabs" role="tablist" aria-label="Staff hub sections">
      <button class="staff-hub-tab active" id="staff-flights-tab" type="button" role="tab" aria-selected="true" aria-controls="staff-flights-panel" data-staff-tab="flights">Flights</button>
      ${isHost ? '<button class="staff-hub-tab" id="staff-host-tab" type="button" role="tab" aria-selected="false" aria-controls="staff-host-panel" data-staff-tab="host">Host tools</button>' : ''}
    </div>
    <section class="staff-hub-panel" id="staff-flights-panel" role="tabpanel" aria-labelledby="staff-flights-tab">
      <div class="staff-flight-board-heading"><div><h3>Hosted flights</h3><p>Join a crew position on a flight published by the host.</p></div></div>
      <div id="staff-flight-list" class="staff-flight-list"></div>
      <p class="staff-flight-note">Choose one position per flight. Sign-ups are saved in this browser and are not shared across devices.</p>
    </section>
    ${isHost ? `<section class="staff-hub-panel" id="staff-host-panel" role="tabpanel" aria-labelledby="staff-host-tab" hidden>
      <div class="host-tools">
        <div class="host-create-heading"><div><h3>Put a new flight on the board.</h3><p>Only the host account can publish a departure.</p></div><button id="open-create-flight" class="create-flight-button" type="button" aria-label="Create a flight">＋</button></div>
        <form id="create-flight-form" class="staff-form" hidden>
          <div class="form-grid">
            <label class="field"><span class="field-label">FLIGHT NUMBER</span><input name="number" placeholder="BA 204" required maxlength="8"></label>
            <label class="field"><span class="field-label">AIRCRAFT</span><select name="aircraft" required><option value="">Choose aircraft</option><option>Airbus A320</option><option>Airbus A350</option><option>Airbus A380</option><option>Boeing 777</option><option>Boeing 787 Dreamliner</option><option value="Other">Other</option></select></label>
          </div>
          <label class="field custom-aircraft-field" hidden><span class="field-label">AIRCRAFT NAME</span><input name="customAircraft" placeholder="Enter aircraft type" maxlength="60" disabled></label>
          <div class="form-grid">
            <label class="field"><span class="field-label">DEPARTING FROM</span><select name="origin" required><option value="London Heathrow">London Heathrow · LHR</option><option value="London Gatwick">London Gatwick · LGW</option></select></label>
            <label class="field"><span class="field-label">FLIGHT DATE & TIME</span><input name="date" type="datetime-local" required></label>
          </div>
          <div class="form-grid">
            <label class="field"><span class="field-label">WHERE TO?</span><input name="destination" placeholder="Destination city" required maxlength="60"></label>
            <label class="field"><span class="field-label">DESTINATION AIRPORT</span><input name="destinationAirport" placeholder="e.g. JFK" required minlength="3" maxlength="3" pattern="[A-Za-z]{3}"></label>
          </div>
          <label class="field"><span class="field-label">DESTINATION INTRODUCTION</span><input name="description" placeholder="A short description for travellers" required maxlength="180"></label>
          <label class="field"><span class="field-label">SEAT CAPACITY</span><input name="capacity" type="number" min="6" max="48" value="24" required></label>
          <p id="flight-form-message" class="form-message" role="status" aria-live="polite"></p>
          <button class="primary-button full-button" type="submit">Publish flight <span aria-hidden="true">→</span></button>
        </form>
      </div>
    </section>` : ''}`;
  renderStaffFlightBoard(session);
  $('#sign-out').addEventListener('click', () => {
    try {
      localStorage.removeItem(STAFF_KEY);
    } catch (error) {
      console.error('Could not clear the staff session.', error);
      toast('Could not sign out in this browser.');
      return;
    }
    renderStaff();
  });
  const createForm = $('#create-flight-form');
  if (createForm) {
    const dateInput = $('input[name="date"]', createForm);
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    dateInput.min = now.toISOString().slice(0, 16);
    $('#open-create-flight').addEventListener('click', () => {
      createForm.hidden = !createForm.hidden;
      if (!createForm.hidden) createForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    $('select[name="aircraft"]', createForm).addEventListener('change', (event) => {
      const customField = $('.custom-aircraft-field', createForm);
      const customInput = $('input[name="customAircraft"]', createForm);
      const isOther = event.currentTarget.value === 'Other';
      customField.hidden = !isOther;
      customInput.disabled = !isOther;
      customInput.required = isOther;
    });
    createForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const currentSession = readStore(STAFF_KEY, null);
      const currentHost = readStore(HOST_KEY, null);
      if (!currentSession || currentSession.role !== 'host'
        || !currentHost
        || String(currentSession.discord).toLowerCase() !== String(currentHost.discord).toLowerCase()
        || String(currentSession.roblox).toLowerCase() !== String(currentHost.roblox).toLowerCase()) {
        $('#flight-form-message').textContent = 'Only the signed-in host can publish flights.';
        return;
      }
      const formData = new FormData(createForm);
      const number = String(formData.get('number')).trim().toUpperCase().replace(/\s+/g, '');
      const destination = String(formData.get('destination')).trim();
      const destinationAirport = String(formData.get('destinationAirport')).trim().toUpperCase();
      const departureDate = new Date(String(formData.get('date')));
      const capacity = Number(formData.get('capacity'));
      const message = $('#flight-form-message');
      message.textContent = '';
      if (!/^[A-Z0-9]{2,3}\d{1,4}[A-Z]?$/.test(number)) {
        message.textContent = 'Use a flight number such as BA123 (2–3 letters followed by up to 4 digits).';
        return;
      }
      if (!destination || !/^[A-Z]{3}$/.test(destinationAirport) || !String(formData.get('description')).trim()) {
        message.textContent = 'Enter a destination, its 3-letter airport code, and a short introduction.';
        return;
      }
      if (!Number.isInteger(capacity) || capacity < 6 || capacity > 48) {
        message.textContent = 'Seat capacity must be a whole number between 6 and 48.';
        return;
      }
      if (Number.isNaN(departureDate.getTime()) || departureDate.getTime() <= Date.now()) {
        message.textContent = 'Choose a valid departure time in the future.';
        return;
      }
      const flights = getFlights();
      if (flights.some((flight) => flight.number.toUpperCase() === number)) {
        message.textContent = 'That flight number is already on the board.';
        return;
      }
      const flight = {
        id: window.crypto.randomUUID ? window.crypto.randomUUID() : `flight-${Date.now()}`,
        number,
        aircraft: String(formData.get('aircraft')) === 'Other'
          ? String(formData.get('customAircraft')).trim()
          : String(formData.get('aircraft')),
        destination,
        origin: String(formData.get('origin')).trim(),
        destinationAirport,
        description: String(formData.get('description')).trim(),
        date: String(formData.get('date')),
        capacity
      };
      flights.push(flight);
      if (!writeStore(FLIGHTS_KEY, flights)) return;
      renderFlights();
      renderDestinations();
      renderStaff();
      toast(`${number} is now on the flight board.`);
    });
  }
}

$('#booking-form').addEventListener('submit', (event) => {
  event.preventDefault();
  bookingName = $('#traveller-name').value.trim();
  $('#booking-message').textContent = '';
  if (!validRobloxUsername(bookingName)) {
    $('#booking-message').textContent = 'Enter a valid Roblox username (3–20 letters, numbers or underscores).';
    return;
  }
  $('#booking-form').hidden = true;
  $('#ticket-result').hidden = true;
  showFlightChoices();
});

$$('.nav-link, .booking-tab, .header-book, .hero .primary-button').forEach((button) => {
  button.addEventListener('click', () => setView(button.dataset.view));
});
$('#destination-search').addEventListener('input', renderDestinationSearch);
$('.menu-toggle').addEventListener('click', () => {
  const open = $('.main-nav').classList.toggle('open');
  $('.menu-toggle').setAttribute('aria-expanded', String(open));
});
$$('.auth-tab').forEach((tab) => tab.addEventListener('click', () => setAuthMode(tab.dataset.auth)));

$('#staff-session').addEventListener('click', (event) => {
  const tab = event.target.closest('[data-staff-tab]');
  if (tab) {
    setStaffTab(tab.dataset.staffTab);
    return;
  }
  const positionButton = event.target.closest('[data-crew-flight]');
  if (positionButton) toggleCrewPosition(positionButton.dataset.crewFlight, positionButton.dataset.crewPosition);
});

$('#staff-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submitButton = $('button[type="submit"]', form);
  if (submitButton.disabled) return;
  const data = new FormData(form);
  const discord = String(data.get('discord')).trim();
  const roblox = String(data.get('roblox')).trim();
  if (!discord || !validRobloxUsername(roblox)) {
    $('#staff-message').textContent = 'Enter a Discord username and a valid Roblox username (3–20 letters, numbers or underscores).';
    return;
  }
  const staffCode = String(data.get('staffCode')).trim();
  if (!staffCode) {
    $('#staff-message').textContent = 'Enter the staff code.';
    return;
  }
  $('#staff-message').textContent = '';
  submitButton.disabled = true;
  const problem = await checkStaffCode(staffCode);
  submitButton.disabled = false;
  if (problem) {
    $('#staff-message').textContent = problem;
    return;
  }
  if (!writeStore(STAFF_KEY, { role: 'staff', name: roblox, discord, roblox, codeVerified: true })) return;
  form.reset();
  renderStaff();
  toast(`Welcome to the staff hub, ${roblox}.`);
});

$('#host-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const existing = readStore(HOST_KEY, null);
  if (!existing) {
    const discord = String($('input[name="hostDiscord"]', form).value).trim();
    const roblox = String($('input[name="hostRoblox"]', form).value).trim();
    const password = $('input[name="hostPassword"]', form).value;
    if (!discord || !validRobloxUsername(roblox) || password.length < 8) {
      $('#staff-message').textContent = 'Enter a Discord username, a valid Roblox username, and a password of at least 8 characters.';
      return;
    }
    let passwordHash;
    try {
      passwordHash = await hashPassword(password);
    } catch (error) {
      console.error('Could not secure the host password.', error);
      $('#staff-message').textContent = error.message;
      return;
    }
    if (!writeStore(HOST_KEY, { discord, roblox, passwordHash })) return;
    if (!writeStore(STAFF_KEY, { role: 'host', name: roblox, discord, roblox })) return;
    renderStaff();
    toast('Host login created on this browser.');
    return;
  }
  const discord = String($('input[name="loginDiscord"]', form).value).trim();
  const roblox = String($('input[name="loginRoblox"]', form).value).trim();
  const password = $('input[name="loginPassword"]', form).value;
  if (!discord || !validRobloxUsername(roblox) || !password) {
    $('#staff-message').textContent = 'Enter your host Discord username, Roblox username and password.';
    return;
  }
  let passwordHash;
  try {
    passwordHash = await hashPassword(password);
  } catch (error) {
    console.error('Could not verify the host password.', error);
    $('#staff-message').textContent = error.message;
    return;
  }
  if (discord.toLowerCase() !== String(existing.discord || '').toLowerCase()
    || roblox.toLowerCase() !== String(existing.roblox || '').toLowerCase()
    || passwordHash !== existing.passwordHash) {
    $('#staff-message').textContent = 'Those host details do not match. Please try again.';
    return;
  }
  if (!writeStore(STAFF_KEY, { role: 'host', name: roblox, discord: existing.discord, roblox: existing.roblox })) return;
  renderStaff();
  toast(`Welcome back, ${roblox}.`);
});

$('#flight-list').addEventListener('click', (event) => {
  const button = event.target.closest('[data-book-flight]');
  if (!button) return;
  bookingName = $('#traveller-name').value.trim();
  if (!bookingName) {
    setView('book');
    $('#traveller-name').focus();
    toast('Enter your Roblox username to continue.');
    return;
  }
  setView('book');
  $('#booking-form').hidden = true;
  showFlightChoices(button.dataset.bookFlight);
});

window.addEventListener('storage', (event) => {
  if (event.key === FLIGHTS_KEY) {
    if (activeView === 'flights') renderFlights();
    renderDestinations();
    if (selectedFlight && !getFlights().some((flight) => flight.id === selectedFlight.id)) {
      selectedFlight = null;
      selectedSeat = null;
      $('#booking-workflow').hidden = false;
      showFlightChoices();
    } else if (!selectedFlight && !$('#booking-workflow').hidden) {
      showFlightChoices();
    }
    if (activeView === 'staff') renderStaff();
  }
  if (event.key === BOOKINGS_KEY) {
    if (activeView === 'flights') renderFlights();
    if (selectedFlight && !$('#booking-workflow').hidden) showSeats(selectedFlight.id);
  }
  if (event.key === CREW_KEY && activeView === 'staff') renderStaff();
  if (event.key === HOST_KEY || event.key === STAFF_KEY) renderStaff();
});

renderFlights();
renderDestinations();
renderStaff();
