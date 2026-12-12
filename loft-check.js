(() => {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const menuButton = document.getElementById('menuButton');
  const mobileMenu = document.getElementById('mobileMenu');
  if (menuButton && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.hidden = true;
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open menu');
      document.body.style.overflow = '';
    };
    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      if (isOpen) return closeMenu();
      mobileMenu.hidden = false;
      menuButton.setAttribute('aria-expanded', 'true');
      menuButton.setAttribute('aria-label', 'Close menu');
      document.body.style.overflow = 'hidden';
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !mobileMenu.hidden) {
        closeMenu();
        menuButton.focus();
      }
    });
  }

  const form = document.getElementById('loftCheck');
  if (!form) return;

  const questionNames = ['height', 'roof', 'footprint', 'stairs', 'constraints'];
  const progressBar = document.getElementById('progressBar');
  const progressText = document.getElementById('progressText');
  const submitButton = document.getElementById('showResult');
  const result = document.getElementById('checkResult');
  const resultTitle = document.getElementById('resultTitle');
  const resultBody = document.getElementById('resultBody');
  const resultFocus = document.getElementById('resultFocus');
  const resetButton = document.getElementById('resetCheck');

  const getAnswers = () => Object.fromEntries(
    questionNames.map(name => [name, form.querySelector(`input[name="${name}"]:checked`)?.value || null])
  );

  const updateProgress = () => {
    const answers = getAnswers();
    const answered = Object.values(answers).filter(Boolean).length;
    const percentage = (answered / questionNames.length) * 100;
    progressBar.style.width = `${percentage}%`;
    progressText.textContent = `${answered} of ${questionNames.length} answered`;
    submitButton.disabled = answered !== questionNames.length;
  };

  form.addEventListener('change', event => {
    updateProgress();
    const fieldset = event.target.closest('fieldset');
    if (fieldset) fieldset.classList.add('is-answered');
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const answers = getAnswers();
    if (Object.values(answers).some(value => !value)) return;

    const complex = Object.entries(answers).filter(([, value]) => value === 'complex').map(([key]) => key);
    const unknown = Object.entries(answers).filter(([, value]) => value === 'unknown').map(([key]) => key);
    const focusNames = {
      height: 'your clear ridge height',
      roof: 'the roof structure',
      footprint: 'the genuinely usable floor area',
      stairs: 'a compliant staircase position',
      constraints: 'the planning position and property constraints'
    };

    let title;
    let body;
    if (complex.length === 0 && unknown.length <= 1) {
      title = 'Promising early signs.';
      body = 'Your answers suggest that the main early indicators are encouraging. That is not confirmation that the loft can be converted, but it gives a specialist a useful basis for a more detailed feasibility conversation.';
    } else if (complex.length >= 2) {
      title = 'Potential may still exist, with more design work.';
      body = 'A number of your answers point to areas that could make the project more involved. These are not automatic deal-breakers. They do mean that structural, spatial or planning advice should shape the concept from the beginning.';
    } else {
      title = 'A few decisive details still need checking.';
      body = 'Your answers do not point to a simple yes or no. The most useful next step is to verify the uncertain or constrained areas before settling on a room layout or conversion type.';
    }

    const priorities = [...complex, ...unknown].filter((value, index, list) => list.indexOf(value) === index);
    const focus = priorities.length
      ? priorities.slice(0, 3).map(key => focusNames[key]).join(', ').replace(/, ([^,]*)$/, ' and $1')
      : 'a professional site check, the structural design and the permissions that apply to your property';

    resultTitle.textContent = title;
    resultBody.textContent = body;
    resultFocus.textContent = `Prioritise ${focus}.`;
    form.hidden = true;
    result.hidden = false;
    result.focus({ preventScroll: true });
    result.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  });

  resetButton.addEventListener('click', () => {
    form.reset();
    form.querySelectorAll('fieldset').forEach(fieldset => fieldset.classList.remove('is-answered'));
    result.hidden = true;
    form.hidden = false;
    updateProgress();
    form.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });

  updateProgress();

  if (!document.querySelector('script[data-cf-beacon]')) {
    const analyticsScript = document.createElement('script');
    analyticsScript.type = 'module';
    analyticsScript.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    analyticsScript.dataset.cfBeacon = '{"token":"14b7d59bac9948f5813ada68ad5bf849"}';
    document.body.appendChild(analyticsScript);
  }
})();