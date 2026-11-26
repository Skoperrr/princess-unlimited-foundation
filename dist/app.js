const projects = [
  { id: 'mabopane', label: '2025', status: 'Past', category: 'Winter support', name: 'Mabopane Winter Drive', image: 'winter', description: 'The Mabopane Winter Drive distributed 500 blankets and soup packets.' },
  { id: 'community-library', label: 'Past drive', status: 'Past', category: 'Education', name: 'Community Library Project', image: 'library', description: 'The project stocked shelves at the Chiawelo Community Youth Center.' },
  { id: 'supplies', label: '30 Nov 2026', status: 'Active', category: 'Care & Support', name: 'Orphanage Supply Drop', target: 'Little Rose Centre', progress: 30, items: ['Non-perishable infant formula', 'Nappies (sizes 3, 4 and 5)', 'Warm pyjamas for children aged 2–8'] },
  { id: 'school', label: '15 Mar 2027', status: 'Upcoming', category: 'Education', name: 'Winter Warmth & Stationery', target: 'Basani Primary School', progress: 65, items: ['Backpacks and pencil cases (fully funded)', 'Winter beanies and scarves (45 still needed)', 'Scientific calculators (20 still needed)'] },
  { id: 'uniforms', label: 'School uniforms', status: 'Example', category: 'Education', name: 'School Uniform Drive', description: 'An example drive to collect uniforms and school shoes.' },
  { id: 'reading', label: 'Reading kits', status: 'Example', category: 'Literacy', name: 'Community Reading Kits', description: 'An example drive to put together bundles of books and learning materials.' },
  { id: 'winter-packs', label: 'Winter care packs', status: 'Example', category: 'Winter support', name: 'Winter Care Packs', description: 'An example drive to gather warm clothing and everyday essentials.' },
];
const stories = [
  { name: 'Mabopane Winter Drive 2025', image: 'winter', category: 'Past drive', copy: 'The Mabopane Winter Drive distributed 500 blankets and soup packets.' },
  { name: 'Stationery Sorting', image: 'sorting', category: 'Volunteers', copy: 'Corporate volunteers helped sort stationery before it was distributed.' },
  { name: 'Community Library Project', image: 'library', category: 'Past drive', copy: 'The project stocked shelves at the Chiawelo Community Youth Center.' },
];
const locations = [
  ['Johannesburg Central Hub', '154 Rosebank Rd, Rosebank, Johannesburg, 2196', 'Mon–Fri, 08:00–17:00'],
  ['Pretoria East Collection Center', '88 Lynnwood Rd, Brooklyn, Pretoria, 0181', 'Mon–Sat, 09:00–15:00'],
  ['Soshanguve Community Hall', 'Block H, Main Street, Soshanguve, 0152', 'Weekends, 10:00–14:00'],
];
const causes = [
  { id: 'school', name: 'Winter Warmth & Stationery', cost: 100, single: 'learner', plural: 'learners' },
  { id: 'supplies', name: 'Orphanage Supply Drop', cost: 250, single: 'care package', plural: 'care packages' },
];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const money = new Intl.NumberFormat('en-ZA', { maximumFractionDigits: 2 });
const moneyWithCents = new Intl.NumberFormat('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ruler = document.querySelector('.ruler');
const projectGrid = document.querySelector('.project-grid');
if (ruler && projectGrid) setupProjects();

function setupProjects() {
  let expanded = 'school';
  let selectedProject = expanded;

  const timeline = ruler.parentElement;
  const [earlier, later] = timeline.previousElementSibling.querySelectorAll('button');

  function detailContent(project) {
    if (project.status === 'Past') {
      return `<img class="project-image" src="/assets/${project.image}.webp" alt="" loading="lazy"><p>${project.description}</p>`;
    }
    if (project.status === 'Example') {
      return `<p>${project.description}</p><p>Dates and drop-off details will be added if the drive is confirmed.</p>`;
    }
    return `<p>Supporting ${project.target}</p>
      <p>Drop-off deadline: ${project.label}</p>
      ${project.status === 'Active' ? `<div class="progress-label"><span>Goal progress</span><span>${project.progress}%</span></div><progress class="project-progress" aria-label="Goal progress" value="${project.progress}" max="100"></progress>` : ''}
      <ul>${project.items.map(item => `<li>${item}</li>`).join('')}</ul>
      <a class="textlink" href="/get-involved/?cause=${project.id}#contribute">Support this project</a>`;
  }

  for (const project of projects) {
    ruler.insertAdjacentHTML('beforeend', `<button type="button" data-project="${project.id}" aria-label="${project.name}, ${project.label}, ${project.status}" aria-controls="detail-${project.id}">${project.label}<span>${project.status}</span></button>`);
  }
  const cardOrder = ['school', 'supplies', 'uniforms', 'reading', 'winter-packs', 'mabopane', 'community-library'];
  for (const [index, id] of cardOrder.entries()) {
    const project = projects.find(entry => entry.id === id);
    projectGrid.insertAdjacentHTML('beforeend', `<article class="project" style="--col:${Math.min(index % 4 + 1, 3)};--row:${Math.floor(index / 4) + 1};--mobile-row:${Math.floor(index / 2) + 1}"><button class="project-toggle" type="button" data-project="${project.id}" aria-controls="detail-${project.id}"><span><small>${project.status} · ${project.category}</small><strong>${project.name}</strong></span><span class="toggle-icon" aria-hidden="true"></span></button><div class="project-detail" id="detail-${project.id}" hidden>${detailContent(project)}</div></article>`);
  }

  const markers = [...ruler.querySelectorAll('button')];
  const tickRail = document.createElement('div');
  tickRail.className = 'ruler-ticks';
  tickRail.setAttribute('aria-hidden', 'true');
  const ticks = Array.from({ length: 141 }, (_, index) => {
    const tick = document.createElement('i');
    if (index % 5 === 0) tick.className = 'major';
    tickRail.append(tick);
    return tick;
  });
  ruler.prepend(tickRail);

  function paintRuler() {
    const marker = markers.find(button => button.dataset.project === selectedProject);
    const centre = marker.offsetLeft + marker.offsetWidth / 2;
    for (const tick of ticks) {
      const distance = Math.abs(tick.offsetLeft + tick.offsetWidth / 2 - centre);
      const bulge = 25 * Math.exp(-((distance / 58) ** 2));
      tick.style.setProperty('--bulge', bulge.toFixed(2) + 'px');
    }
    markers.forEach(button => button.classList.toggle('selected-marker', button === marker));
  }

  new ResizeObserver(() => {
    const inset = Math.max(0, (timeline.clientWidth - markers[0].offsetWidth) / 2);
    ruler.style.setProperty('--ruler-inset', inset + 'px');
    paintRuler();
    syncScrollControls();
  }).observe(timeline);
  function syncScrollControls() {
    earlier.disabled = timeline.scrollLeft <= 1;
    later.disabled = timeline.scrollLeft + timeline.clientWidth >= timeline.scrollWidth - 1;
  }
  for (const button of [earlier, later]) {
    button.addEventListener('click', () => {
      timeline.scrollBy({ left: timeline.clientWidth * .65 * Number(button.dataset.timelineStep), behavior: reduceMotion.matches ? 'instant' : 'smooth' });
    });
  }
  timeline.addEventListener('scroll', syncScrollControls, { passive: true });
  new ResizeObserver(syncScrollControls).observe(timeline);

  function revealMarker(id, behavior) {
    const marker = ruler.querySelector(`[data-project="${id}"]`);
    const left = marker.offsetLeft + (marker.offsetWidth - timeline.clientWidth) / 2;
    timeline.scrollTo({ left, behavior });
  }

  function renderProjects(animate = false) {
    const cards = [...projectGrid.children];
    const previous = animate && !reduceMotion.matches
      ? cards.map(card => card.getBoundingClientRect())
      : [];
    for (const card of cards) {
      card.getAnimations().forEach(animation => animation.cancel());
    }
    document.querySelectorAll('[data-project]').forEach(button => {
      const open = expanded === button.dataset.project;
      if (button.closest('.ruler')) {
        button.setAttribute('aria-pressed', open);
        return;
      }
      button.setAttribute('aria-expanded', open);
      button.querySelector('.toggle-icon').textContent = open ? '×' : '+';
      document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
      button.closest('.project').classList.toggle('open', open);
    });
    previous.forEach((before, index) => {
      const card = cards[index];
      const after = card.getBoundingClientRect();
      const x = before.left - after.left;
      const y = before.top - after.top;
      const scaleX = before.width / after.width;
      const scaleY = before.height / after.height;
      if (Math.abs(x) + Math.abs(y) < 1 && Math.abs(scaleX - 1) + Math.abs(scaleY - 1) < .01) return;
      card.animate([
        { transform: `translate(${x}px, ${y}px) scale(${scaleX}, ${scaleY})` },
        { transform: 'none' },
      ], { duration: 340, easing: 'cubic-bezier(.2,.7,.28,1)' });
    });
  }
  document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => {
    selectedProject = button.dataset.project;
    expanded = expanded === selectedProject ? null : selectedProject;
    renderProjects(true);
    paintRuler();
    revealMarker(selectedProject, reduceMotion.matches ? 'instant' : 'smooth');
  }));
  renderProjects();
  const initialInset = Math.max(0, (timeline.clientWidth - markers[0].offsetWidth) / 2);
  ruler.style.setProperty('--ruler-inset', initialInset + 'px');
  paintRuler();
  revealMarker(expanded, 'instant');
  syncScrollControls();


}

const popup = document.getElementById('popup');
function showDialog(title, content) {
  document.getElementById('dialog-title').textContent = title;
  document.getElementById('dialog-body').innerHTML = content;
  popup.showModal();
}
popup.addEventListener('click', event => {
  const bounds = popup.getBoundingClientRect();
  if (event.target === popup && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) popup.close();
});
document.getElementById('show-maps')?.addEventListener('click', () => {
  showDialog('Official drop-off points', '<p>Select a location to get directions in Google Maps.</p>' + locations.map(([name, address, hours]) =>
    `<a class="location" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(address)}" target="_blank" rel="noopener noreferrer"><strong>${name}</strong><small>${address}</small><small>${hours}</small></a>`
  ).join(''));
});
const storyGrid = document.querySelector('.story-grid');
for (const story of storyGrid ? stories : []) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'story';
  button.innerHTML = `<img src="/assets/${story.image}.webp" alt="" loading="lazy"><span><small>${story.category}</small><strong>${story.name}</strong></span>`;
  button.addEventListener('click', () => showDialog(story.name, `<img class="dialog-image" src="/assets/${story.image}.webp" alt=""><p>${story.copy}</p>`));
  storyGrid?.append(button);
}

if (document.getElementById('giving')) setupGiving();
function setupGiving() {
  const cause = document.getElementById('cause');
  const custom = document.getElementById('custom');
  const customField = document.getElementById('custom-field');
  const customValue = document.getElementById('custom-value');
  const estimate = document.getElementById('estimate');
  const presets = document.querySelectorAll('[data-amount]');
  let amount = 500;
  cause.innerHTML = causes.map(option => `<option value="${option.id}">${option.name}</option>`).join('');
  const amountError = document.getElementById('amount-error');

  function donationValue() {
    if (amount !== null) return amount;
    const value = customValue.value.trim();
    return /^\d+(?:[.,]\d{1,2})?$/.test(value) ? Number(value.replace(',', '.')) : NaN;
  }

  function clearAmountError() {
    amountError.hidden = true;
    customValue.removeAttribute('aria-invalid');
  }

  function updateEstimate() {
    const option = causes.find(item => item.id === cause.value);
    const value = donationValue();
    const count = Math.floor(value / option.cost);
    const formattedAmount = (Number.isInteger(value) ? money : moneyWithCents).format(value);
    estimate.textContent = !Number.isFinite(value) || value < 1 ? 'Enter a donation amount' :
      count < 1 ? `R${formattedAmount} can contribute to this cause` :
        `R${formattedAmount} could help ${money.format(count)} ${count === 1 ? option.single : option.plural}`;
  }
  for (const preset of presets) {
    preset.addEventListener('click', () => {
      amount = Number(preset.dataset.amount);
      presets.forEach(button => button.setAttribute('aria-pressed', button === preset));
      custom.hidden = false;
      customField.hidden = true;
      customValue.disabled = true;
      clearAmountError();
      updateEstimate();
    });
  }
  custom.addEventListener('click', () => {
    amount = null;
    presets.forEach(button => button.setAttribute('aria-pressed', 'false'));
    custom.hidden = true;
    customField.hidden = false;
    customValue.disabled = false;
    customValue.focus();
    updateEstimate();
  });
  customValue.addEventListener('input', () => {
    clearAmountError();
    updateEstimate();
  });
  cause.addEventListener('change', updateEstimate);
  const requestedCause = new URLSearchParams(location.search).get('cause');
  if (causes.some(option => option.id === requestedCause)) cause.value = requestedCause;
  document.getElementById('giving').addEventListener('submit', event => {
    event.preventDefault();
    const value = donationValue();
    if (!Number.isFinite(value) || value < 1) {
      amountError.textContent = 'Enter an amount of R1 or more, using up to two decimal places.';
      amountError.hidden = false;
      customValue.setAttribute('aria-invalid', 'true');
      customValue.focus();
      return;
    }
    showDialog('Online checkout unavailable', '<p>The foundation’s payment link is pending. Contact the foundation to ask about giving to this project.</p><p><a class="textlink" href="mailto:hello@princessunlimited.org?subject=Donation%20enquiry">Email the foundation</a></p>');
  });
  updateEstimate();
}

if (document.querySelector('.stats')) setupStats();
function setupStats() {
  const stats = document.querySelector('.stats');
  const counts = stats.querySelectorAll('[data-count]');
  const ring = stats.querySelector('.ring div');
  function paintStats(progress) {
    for (const number of counts) {
      const current = Math.round(Number(number.dataset.count) * progress);
      number.textContent = number.dataset.short && current >= 1000 ? `${Math.floor(current / 1000)}k${progress === 1 ? '+' : ''}` : current.toLocaleString('en-US') + (number.dataset.suffix || '');
    }
    ring.style.setProperty('--fill', progress * 100 + '%');
  }
  paintStats(reduceMotion.matches ? 1 : 0);
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    const start = performance.now();
    function frame(now) {
      const progress = reduceMotion.matches ? 1 : Math.min(1, (now - start) / 1100);
      paintStats(1 - (1 - progress) ** 3);
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }, { threshold: .35 });
  observer.observe(stats);
}

const orbit = document.querySelector('.orbit');
if (orbit) setupOrbit(orbit);

function setupOrbit(orbit) {
  const photos = ['orbit-0', 'orbit-1', 'orbit-2', 'orbit-3', 'orbit-4', 'orbit-5', 'about'];
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  const definitions = document.createElementNS(namespace, 'defs');
  const track = document.createElementNS(namespace, 'path');
  definitions.append(track);
  svg.append(definitions);
  svg.classList.add('orbit-track');
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  orbit.append(svg, canvas);
  if (!context) return;

  const photosByIndex = photos.map(name => {
    const photo = new Image();
    photo.addEventListener('load', scheduleDraw, { once: true });
    photo.src = `/assets/${name}.webp`;
    return photo;
  });
  let count = 0;
  let length = 0;
  let cardWidth = 0;
  let cardHeight = 0;
  let frameRequest = 0;
  let offset = null;
  let lastFrame = null;

  function paintTriangle(photo, a, b, c, sourceX, sourceY, sourceWidth, sourceHeight) {
    context.save();
    // Overlap the internal triangle edges slightly to avoid subpixel seams.
    const centreX = (a.x + b.x + c.x) / 3;
    const centreY = (a.y + b.y + c.y) / 3;
    context.beginPath();
    for (const point of [a, b, c]) {
      const dx = point.x - centreX;
      const dy = point.y - centreY;
      const scale = 1 + .65 / (Math.hypot(dx, dy) || 1);
      context.lineTo(centreX + dx * scale, centreY + dy * scale);
    }
    context.closePath();
    context.clip();
    context.transform(b.x - a.x, b.y - a.y, c.x - a.x, c.y - a.y, a.x, a.y);
    context.scale(Math.sign(sourceWidth), Math.sign(sourceHeight));
    const width = Math.abs(sourceWidth);
    const height = Math.abs(sourceHeight);
    context.drawImage(photo, -sourceX / width, -sourceY / height,
      photo.naturalWidth / width, photo.naturalHeight / height);
    context.restore();
  }

  function paintPhoto(pose) {
    const { photo, point, tilt, bendX, bendY, scale } = pose;
    if (!photo.naturalWidth || scale <= 0) return;
    context.save();
    context.translate(point.x, point.y);
    context.rotate(tilt * Math.PI / 180);
    context.scale(scale, scale);

    const columns = 8;
    const rows = 5;
    const mesh = Array.from({ length: rows + 1 }, (_, row) =>
      Array.from({ length: columns + 1 }, (_, column) => {
        const u = column / columns * 2 - 1;
        const v = row / rows * 2 - 1;
        return {
          x: u * (cardWidth / 2 - Math.abs(bendX)) + bendX * (v * v - .5),
          y: v * (cardHeight / 2 - Math.abs(bendY)) + bendY * (u * u - .5),
        };
      })
    );
    const perimeter = [...mesh[0], ...mesh.slice(1).map(row => row.at(-1)),
      ...mesh.at(-1).slice(0, -1).reverse(), ...mesh.slice(1, -1).reverse().map(row => row[0])];
    context.beginPath();
    const last = perimeter.at(-1);
    context.moveTo((last.x + perimeter[0].x) / 2, (last.y + perimeter[0].y) / 2);
    perimeter.forEach((point, index) => {
      const next = perimeter[(index + 1) % perimeter.length];
      context.quadraticCurveTo(point.x, point.y, (point.x + next.x) / 2, (point.y + next.y) / 2);
    });
    context.closePath();
    context.clip();

    const width = photo.naturalWidth / columns;
    const height = photo.naturalHeight / rows;
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const a = mesh[row][column];
        const b = mesh[row][column + 1];
        const c = mesh[row + 1][column];
        const d = mesh[row + 1][column + 1];
        paintTriangle(photo, a, b, c, column * width, row * height, width, height);
        paintTriangle(photo, d, c, b, (column + 1) * width, (row + 1) * height, -width, -height);
      }
    }
    context.restore();
  }

  function pointAt(distance) {
    return track.getPointAtLength((distance + length) % length);
  }

  function draw(now) {
    frameRequest = 0;
    if (!length) return;
    const rect = orbit.getBoundingClientRect();
    const travel = Math.max(0, Math.min(window.scrollY, window.scrollY + rect.bottom));
    const target = reduceMotion.matches ? 0 : travel * .86;
    const elapsed = lastFrame === null ? 16 : Math.min(50, now - lastFrame);
    if (offset === null || reduceMotion.matches) offset = target;
    offset += (target - offset) * (1 - Math.exp(-elapsed / 48));
    const settling = Math.abs(target - offset) > .2;
    if (!settling) offset = target;
    lastFrame = settling ? now : null;
    const phase = length * .02 + offset;
    context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    const xCentre = rect.width / 2;
    const poses = Array.from({ length: count }, (_, index) => {
      const distance = phase + index * length / count;
      const point = pointAt(distance);
      const before = pointAt(distance - 4);
      const after = pointAt(distance + 4);
      const dx = after.x - before.x;
      const dy = after.y - before.y;
      const speed = Math.hypot(dx, dy) || 1;
      const ax = after.x + before.x - 2 * point.x;
      const ay = after.y + before.y - 2 * point.y;
      const tangent = Math.atan2(dy * dx, dx * dx + .23 * speed * speed) * 180 / Math.PI;
      const curvature = 2 * (dx * ay - dy * ax) / speed ** 3;
      const tilt = Math.max(-35, Math.min(35, tangent));
      const angle = tilt * Math.PI / 180;
      const localX = (-dy * Math.cos(angle) + dx * Math.sin(angle)) / speed;
      const localY = (dy * Math.sin(angle) + dx * Math.cos(angle)) / speed;
      const bow = Math.max(-cardHeight * .23, Math.min(cardHeight * .23, curvature * cardWidth ** 2 / 2.7));
      // Ease into a shallower bend so tight end turns keep a broad photo face.
      const edge = Math.min(1, Math.max(0, (Math.abs(point.x / xCentre - 1) - .62) / .22));
      const horizontalLimit = cardWidth * (.18 - .10 * edge);
      const verticalLimit = cardHeight * (.23 - .08 * edge);
      const bendX = horizontalLimit * Math.tanh(bow * localX / horizontalLimit);
      const bendY = verticalLimit * Math.tanh(bow * localY / verticalLimit);
      return { photo: photosByIndex[index % photosByIndex.length], point, tilt,
        bendX, bendY, scale: 1, rear: dx * dy < 0 };
    });

    // Leave a narrow gap where neighbours bunch at the outside turns.
    poses.forEach((pose, index) => {
      const next = poses[(index + 1) % poses.length];
      const dx = next.point.x - pose.point.x;
      const dy = next.point.y - pose.point.y;
      const direction = Math.atan2(dy, dx);
      const projectedRadius = ({ tilt }) => {
        const angle = direction - tilt * Math.PI / 180;
        return (Math.abs(Math.cos(angle)) * cardWidth + Math.abs(Math.sin(angle)) * cardHeight) / 2;
      };
      const scale = Math.min(1, (Math.hypot(dx, dy) - Math.max(3, cardWidth * .045)) /
        (projectedRadius(pose) + projectedRadius(next)));
      pose.scale = Math.min(pose.scale, scale);
      next.scale = Math.min(next.scale, scale);
    });

    // Paint the rising diagonal first and the descending diagonal on top.
    // The layers are opaque, so a front card can naturally cover a rear card.
    for (const pose of poses) {
      if (pose.rear) paintPhoto(pose);
    }
    for (const pose of poses) {
      if (!pose.rear) paintPhoto(pose);
    }
    if (settling) scheduleDraw();
  }

  function scheduleDraw() {
    if (!frameRequest) frameRequest = requestAnimationFrame(draw);
  }

  function measure() {
    const { clientWidth: width, clientHeight: height } = orbit;
    if (!width || !height) return;
    cardWidth = Math.min(111, Math.max(38, width * .112));
    cardHeight = cardWidth * .82;
    const x = width / 2;
    const y = height / 2;
    const reach = x - cardWidth * .63 - 6;
    const rise = (y - cardWidth * .58 - 5) * 1.24;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    track.setAttribute('d', `M ${x} ${y}
      C ${x + reach * .48} ${y - rise} ${x + reach} ${y - rise} ${x + reach} ${y}
      S ${x + reach * .48} ${y + rise} ${x} ${y}
      S ${x - reach} ${y - rise} ${x - reach} ${y}
      S ${x - reach * .48} ${y + rise} ${x} ${y} Z`);
    length = track.getTotalLength();
    const slots = Math.floor(length / (cardWidth * 1.09));
    // An odd count keeps the two passages through the centre half a slot apart.
    count = Math.max(7, slots % 2 ? slots : slots - 1);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    scheduleDraw();
  }

  window.addEventListener('scroll', () => {
    if (!reduceMotion.matches) scheduleDraw();
  }, { passive: true });
  new ResizeObserver(measure).observe(orbit);
  reduceMotion.addEventListener('change', scheduleDraw);
  measure();
}
