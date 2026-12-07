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
    image: 'assets/sample-entrance.svg',
    caption: 'Illustration · an entrance with a visible threshold',
    observation: 'The example scene shows a raised threshold at the doorway. The image does not show whether another step-free entrance is available.',
    nextStep: 'Measure the threshold and clear doorway width. Follow the route from the public path to the entrance and note any alternative step-free entry.',
  },
  route: {
    title: 'Ramps & pathways',
    photoTitle: 'Ramp & pathway',
    image: 'assets/sample-route.svg',
    caption: 'Illustration · a sloped path leading to a campus building',
    observation: 'The example scene shows a sloped path and handrails. A picture cannot establish the slope, surface condition, or whether the landing is large enough.',
    nextStep: 'Measure the slope and landing, then check for a continuous, firm route with enough clear width.',
  },
  washroom: {
    title: 'Washrooms',
    photoTitle: 'Campus washroom',
    image: 'assets/sample-washroom.svg',
    caption: 'Illustration · a washroom entry and access sign',
    observation: 'The example scene shows an access sign beside a washroom entrance. A sign alone does not confirm that the room can be entered or used.',
    nextStep: 'Check clear door width, turning space, grab rails, and whether fixtures can be reached from a seated position.',
  },
  counter: {
    title: 'Service counters',
    photoTitle: 'Service counter',
    image: 'assets/sample-counter.svg',
    caption: 'Illustration · a campus help desk with a lower counter section',
    observation: 'The example scene shows a lower counter section and an open approach. The image does not confirm knee clearance or whether the route to the desk is clear.',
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
  previewImage.alt = example.photoTitle + ' sample illustration';
  previewImage.hidden = false;
  emptyPhoto.hidden = true;
  photoHeading.textContent = example.photoTitle;
  photoState.textContent = 'Example';
  photoState.className = 'state-pill example-state';
  photoCaption.textContent = example.caption;
  clearSelection.hidden = false;
  analyze.disabled = true;
  analyze.textContent = 'Choose your own photo to use AI';
  resultHeading.textContent = 'Example review';
  resultBadge.textContent = 'Illustrative only';
  resultFootnote.textContent = 'Built-in example notes · no image analysis was run.';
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
