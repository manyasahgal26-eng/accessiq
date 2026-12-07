const input = document.querySelector('#photo');
const choosePhoto = document.querySelector('#choose-photo');
const previewImage = document.querySelector('#selected-photo');
const emptyPhoto = document.querySelector('#empty-photo');
const analyze = document.querySelector('#analyze');
const domain = document.querySelector('#domain');
const photoHeading = document.querySelector('#photo-heading');
const photoState = document.querySelector('#photo-state');
const photoCaption = document.querySelector('#photo-caption');
const clearSelection = document.querySelector('#clear-selection');
const resultHeading = document.querySelector('#result-heading');
const resultBadge = document.querySelector('#result-badge');
const resultEmpty = document.querySelector('#result-empty');
const resultContent = document.querySelector('#result-content');
const observation = document.querySelector('#observation');
const nextStep = document.querySelector('#next-step');
const resultFootnote = document.querySelector('#result-footnote');
const sampleCards = [...document.querySelectorAll('[data-sample]')];

const examples = {
  entrance: {
    title: 'Entrance & doors',
    photoTitle: 'Campus entrance',
    image: 'assets/photos/accessible-entrance.jpg',
    caption: 'Real public example photo · accessible entrance in Delhi · not our campus',
    observation: 'The public example photo shows a step-free entrance approach. A photo alone does not confirm doorway width, threshold height, door force, or a continuous route.',
    nextStep: 'Measure the clear doorway and threshold, then follow the route from the public path through the door. Confirm the door can be operated by users.',
  },
  route: {
    title: 'Ramps & pathways',
    photoTitle: 'Ramp & pathway',
    image: 'assets/photos/ramp-handrails.jpg',
    caption: 'Real public example photo · ramp in Lublin, Poland · not our campus',
    observation: 'The public example photo shows a ramp with handrails. It cannot establish the slope, surface condition, handrail details, or whether the landing is large enough.',
    nextStep: 'Measure the slope and landing, then check for a continuous, firm route with enough clear width.',
  },
  washroom: {
    title: 'Washrooms',
    photoTitle: 'Campus washroom',
    image: 'assets/photos/accessible-toilet.jpg',
    caption: 'Real public example photo · accessible toilet in Swansea · not our campus',
    observation: 'The public example photo shows accessible toilet facilities. It cannot confirm the approach route, turning space, reach ranges, or whether every feature is usable.',
    nextStep: 'Check clear door width, turning space, grab rails, and whether fixtures can be reached from a seated position.',
  },
  counter: {
    title: 'Service counters',
    photoTitle: 'Service counter',
    image: 'assets/photos/reception-counter.jpg',
    caption: 'Real public example photo · reception counter in Brisbane · not our campus',
    observation: 'The public example photo shows a reception counter. The image does not confirm counter height, knee clearance, or whether the route to the desk is clear.',
    nextStep: 'Measure the lower counter and knee space, then check that someone using a mobility device can approach and turn.',
  },
};

let photoUrl = '';
let uploadedFile = null;

function setReview(observationText, nextStepText) {
  observation.textContent = observationText;
  nextStep.textContent = nextStepText;
  resultEmpty.hidden = true;
  resultContent.hidden = false;
}

function setEmptyReview(title, body, badge = 'Not reviewed') {
  resultHeading.textContent = title;
  resultBadge.textContent = badge;
  resultEmpty.querySelector('p').textContent = body;
  resultEmpty.hidden = false;
  resultContent.hidden = true;
}

function releaseUploadedPhoto() {
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoUrl = '';
  uploadedFile = null;
  input.value = '';
}

function selectExample(key) {
  const example = examples[key];
  if (!example) return;
  releaseUploadedPhoto();
  sampleCards.forEach((card) => card.setAttribute('aria-pressed', String(card.dataset.sample === key)));
  domain.value = key;
  previewImage.src = example.image;
  previewImage.alt = example.photoTitle + ' real-world public example photo';
  previewImage.hidden = false;
  emptyPhoto.hidden = true;
  photoHeading.textContent = example.photoTitle;
  photoState.textContent = 'Photo example';
  photoState.className = 'state-pill example-state';
  photoCaption.textContent = example.caption;
  clearSelection.hidden = false;
  analyze.disabled = true;
  analyze.textContent = 'Choose your own photo to use AI';
  resultHeading.textContent = 'Example review';
  resultBadge.textContent = 'Demo notes';
  resultFootnote.textContent = 'Real photo from a public example location · prepared demo notes, no AI analysis run.';
  setReview(example.observation, example.nextStep);
  document.querySelector('#review-heading').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function clearPhoto() {
  releaseUploadedPhoto();
  sampleCards.forEach((card) => card.setAttribute('aria-pressed', 'false'));
  previewImage.removeAttribute('src');
  previewImage.hidden = true;
  emptyPhoto.hidden = false;
  photoHeading.textContent = 'Choose an example above';
  photoState.textContent = 'Waiting';
  photoState.className = 'state-pill';
  photoCaption.textContent = 'Choose an area above to preview its sample scene.';
  clearSelection.hidden = true;
  analyze.disabled = true;
  analyze.textContent = 'Review my photo';
  setEmptyReview('Your review will appear here', 'Select a sample area to see an example, or upload your own photo.');
  resultFootnote.textContent = 'This is guidance for a human review, not an access score.';
}

function selectUploadedPhoto(file) {
  releaseUploadedPhoto();
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    setEmptyReview('Choose a supported image', 'Use a JPG, PNG, or WebP photo.');
    return;
  }
  if (file.size > 15 * 1024 * 1024) {
    setEmptyReview('This photo is too large', 'Choose an image under 15 MB.');
    return;
  }

  uploadedFile = file;
  photoUrl = URL.createObjectURL(file);
  previewImage.src = photoUrl;
  previewImage.alt = 'Your selected campus photo';
  previewImage.hidden = false;
  emptyPhoto.hidden = true;
  sampleCards.forEach((card) => card.setAttribute('aria-pressed', 'false'));
  photoHeading.textContent = file.name;
  photoState.textContent = 'Ready';
  photoState.className = 'state-pill ready-state';
  photoCaption.textContent = 'Your image is previewed in this browser. Select Review my photo when ready.';
  clearSelection.hidden = false;
  analyze.disabled = false;
  analyze.textContent = 'Review my photo';
  resultHeading.textContent = 'Ready for an AI-assisted review';
  resultBadge.textContent = 'Your photo';
  resultFootnote.textContent = 'The AI output is a suggestion. A person must verify the location.';
  setEmptyReview('Photo ready', 'Select “Review my photo” to get one observation and one suggested on-site check.', 'Ready');
}

async function smallPhoto() {
  const image = new Image();
  image.src = photoUrl;
  await image.decode();
  const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.72));
  if (!blob || blob.size > 2 * 1024 * 1024) throw new Error('Try a smaller photo.');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read that photo.'));
    reader.readAsDataURL(blob);
  });
}

sampleCards.forEach((card) => card.addEventListener('click', () => selectExample(card.dataset.sample)));
choosePhoto.addEventListener('click', () => input.click());
input.addEventListener('change', () => selectUploadedPhoto(input.files[0]));
clearSelection.addEventListener('click', clearPhoto);

analyze.addEventListener('click', async () => {
  if (!uploadedFile || !photoUrl) return;
  analyze.disabled = true;
  analyze.textContent = 'Reviewing photo…';
  photoState.textContent = 'Reviewing';
  resultHeading.textContent = 'Looking at the selected photo';
  resultBadge.textContent = 'In progress';
  resultFootnote.textContent = 'The review can take a few seconds.';
  setEmptyReview('Reviewing photo', 'Looking for a visible detail and one useful next check.', 'In progress');
  try {
    const image = await smallPhoto();
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image, area: domain.value }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Could not review this photo.');
    photoState.textContent = 'Reviewed';
    photoState.className = 'state-pill ready-state';
    resultHeading.textContent = 'AI-assisted review';
    resultBadge.textContent = 'Check on site';
    resultFootnote.textContent = 'AI output is a suggestion, not an access score or compliance decision.';
    setReview(result.observation, result.next_step);
  } catch (error) {
    photoState.textContent = 'Try again';
    resultHeading.textContent = 'Review could not be completed';
    resultBadge.textContent = 'No result';
    resultFootnote.textContent = 'Your photo remains selected. You can try again or switch to a built-in example.';
    setEmptyReview('Could not review this photo', error.message || 'Please try again.');
  } finally {
    analyze.disabled = !uploadedFile;
    analyze.textContent = 'Review my photo';
  }
});

window.addEventListener('beforeunload', releaseUploadedPhoto);

// The following interactions demonstrate the proposed modules with fictional sample data.
document.querySelectorAll('[data-jump]').forEach((button) => button.addEventListener('click', () => {
  document.getElementById(button.dataset.jump)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}));

document.querySelectorAll('.request-evidence').forEach((button) => button.addEventListener('click', () => {
  const row = button.closest('.evidence-row');
  row.dataset.status = 'requested';
  row.querySelector('.status-icon').textContent = '↗';
  row.querySelector('.status-icon').className = 'status-icon requested';
  row.querySelector('.status-text')?.remove();
  button.textContent = 'Request sent';
  button.disabled = true;
}));

document.querySelectorAll('.route-node.place').forEach((node) => node.addEventListener('click', () => {
  const place = node.querySelector('small').textContent;
  document.querySelectorAll('.route-node.place').forEach((item) => item.classList.toggle('selected', item === node));
  document.querySelector('#route-title').textContent = `${place} is beyond the lobby door`;
  document.querySelector('#route-description').textContent = `In this fictional map, this destination depends on the lobby route. Confirm the door, alternate entrances, and the complete path on site before deciding if access is blocked.`;
}));

document.querySelector('#profile').addEventListener('change', (event) => {
  const profile = event.target.value;
  document.querySelector('#route-description').textContent = profile === 'Wheelchair user'
    ? 'In this fictional map, the door is marked as a possible bottleneck. We have not measured it, so the affected paths remain unconfirmed.'
    : 'In this fictional map, check whether the route is step-free from the path to each destination. Ramps, lifts, thresholds, and outages all need an on-site check.';
});

const budgetSlider = document.querySelector('#budget-slider');
const budgetChecks = [...document.querySelectorAll('.repair-check')];
const rupees = (number) => `₹${Number(number).toLocaleString('en-IN')}`;
function updateBudget() {
  const cap = Number(budgetSlider.value);
  const selected = budgetChecks.filter((check) => check.checked);
  const total = selected.reduce((sum, check) => sum + Number(check.dataset.cost), 0);
  const gain = selected.reduce((sum, check) => sum + Number(check.dataset.gain), 0);
  document.querySelector('#budget-value').textContent = rupees(cap);
  document.querySelector('#budget-total').textContent = rupees(total);
  document.querySelector('#budget-gain').textContent = `${gain} more`;
  const reachable = Math.min(3, 1 + gain);
  document.querySelector('#reach-count').textContent = `${reachable} of 3`;
  document.querySelector('#reach-meter-fill').style.width = `${Math.round(reachable / 3 * 100)}%`;
  document.querySelectorAll('.destination-list li[data-destination]').forEach((item, index) => {
    const restored = index < Math.max(0, reachable - 1);
    item.classList.toggle('reachable', restored);
    item.classList.toggle('unreachable', !restored);
    item.querySelector('span').textContent = restored ? 'Projected*' : 'Needs review';
  });
  const status = document.querySelector('#budget-status');
  status.textContent = total <= cap ? 'Within example budget' : 'Over example budget';
  status.className = `budget-status ${total <= cap ? 'good' : 'over'}`;
  document.querySelector('#budget-note').textContent = selected.length ? 'Confirm measurements first' : 'Select an example repair';
}
budgetSlider.addEventListener('input', updateBudget);
budgetChecks.forEach((check) => check.addEventListener('change', updateBudget));
document.querySelector('#print-report').addEventListener('click', () => window.print());
