const cards = document.querySelector('#cards');
const home = document.querySelector('#home');
const detail = document.querySelector('#detail');
const heading = document.querySelector('#detail-title');
const description = document.querySelector('#description');
const gameArea = document.querySelector('#game');

const carousel = document.querySelector('.hero-carousel');
if (carousel) {
  const slides = [...carousel.querySelectorAll('.hero-slide')];
  const dots = carousel.querySelector('.carousel-dots');
  let current = 0;
  let timer;
  const showSlide = index => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === current));
    [...dots.children].forEach((dot, i) => {
      dot.classList.toggle('is-active', i === current);
      dot.setAttribute('aria-selected', i === current ? 'true' : 'false');
    });
  };
  slides.forEach((slide, i) => {
    const dot = element('button', '', 'carousel-dot');
    dot.type = 'button';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Фотография ${i + 1}`);
    dot.addEventListener('click', () => { showSlide(i); restart(); });
    dots.append(dot);
  });
  const restart = () => { clearInterval(timer); timer = setInterval(() => showSlide(current + 1), 6000); };
  carousel.querySelector('.carousel-prev').addEventListener('click', () => { showSlide(current - 1); restart(); });
  carousel.querySelector('.carousel-next').addEventListener('click', () => { showSlide(current + 1); restart(); });
  carousel.addEventListener('mouseenter', () => clearInterval(timer));
  carousel.addEventListener('mouseleave', restart);
  showSlide(0);
  restart();
}

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}

for (const station of stations) {
  const card = element('a', '', `card ${station.color}`);
  card.href = `#${station.id}`;
  const icon = element('span', station.icon, 'icon');
  icon.setAttribute('aria-hidden', 'true');
  card.append(icon, element('h3', station.title), element('p', station.description),
    element('span', station.games.length || station.subsections ? 'Открыть подразделы' : 'Задания появятся позже', 'status'));
  cards.append(card);
}

function renderRoute() {
  const station = stations.find(item => '#' + item.id === location.hash);
  home.hidden = Boolean(station);
  detail.hidden = !station;
  gameArea.replaceChildren();
  if (!station) {
    if (location.hash === '#stations') document.querySelector('#stations').scrollIntoView();
    else window.scrollTo(0, 0);
    return;
  }
  heading.textContent = station.title;
  description.textContent = station.description;
  window.scrollTo(0, 0);
  heading.focus({preventScroll: true});
  if (station.subsections) {
    const sectionPanel = element('div', '', 'level-picker');
    sectionPanel.append(element('h3', 'Подразделы тактики'));
    for (const subsection of station.subsections) {
      const choose = element('button', subsection.title, 'answer');
      choose.addEventListener('click', () => showSubsection(subsection, station));
      sectionPanel.append(choose);
    }
    gameArea.append(sectionPanel);
    return;
  }
  if (station.levels) {
    const levelPanel = element('div', '', 'level-picker');
    levelPanel.append(element('h3', 'Выбери уровень сложности'));
    for (const level of station.levels) {
      const choose = element('button', level.title, 'answer');
      choose.addEventListener('click', () => showLevel(station, level));
      levelPanel.append(choose);
    }
    gameArea.append(levelPanel);
    if (!station.games.length) gameArea.append(element('p', 'Задания для этого раздела появятся позже.', 'panel'));
  }
  for (const game of station.games.filter(game => !game.mode)) {
    const panel = element('article', '', 'panel');
    const play = element('button', 'Начать игру', 'button');
    play.addEventListener('click', () => startGame(game));
    if (game.demo) panel.append(element('p', 'Пробная игра', 'kicker'));
    panel.append(element('h3', game.title), element('p', `Заданий: ${game.questions.length}`), play);
    gameArea.append(panel);
  }
}

function showSubsection(subsection, station) {
  const sectionPanel = element('article', '', 'panel');
  const back = element('button', '← Назад к подразделам', 'back-button');
  back.addEventListener('click', () => renderRoute());
  sectionPanel.append(back, element('h3', subsection.title), element('p', 'Выбери уровень сложности'));
  for (const level of subsection.levels) {
    const choose = element('button', level.title, 'answer');
    choose.addEventListener('click', () => showLevel(subsection, level));
    sectionPanel.append(choose);
  }
  gameArea.replaceChildren(sectionPanel);
}

function showLevel(station, level) {
  const levelPanel = element('article', '', 'panel');
  const back = element('button', '← Назад к уровням', 'back-button');
  back.addEventListener('click', () => station.isSubsection ? showSubsection(station, { title: 'Тактика' }) : renderRoute());
  levelPanel.append(back);
  levelPanel.append(element('p', level.title, 'kicker'), element('p', level.description));
  if (level.subtopics) {
    levelPanel.append(element('h3', 'Подтемы'));
    for (const topic of level.subtopics) {
      const choose = element('button', topic, 'answer');
      choose.addEventListener('click', () => {
        const topicPanel = element('article', '', 'panel');
        const topicBack = element('button', '← Назад к уровню', 'back-button');
        topicBack.addEventListener('click', () => showLevel(station, level));
        topicPanel.append(topicBack, element('h3', topic), element('p', 'Задания для этой подтемы появятся позже.'));
        gameArea.replaceChildren(topicPanel);
      });
      levelPanel.append(choose);
    }
    gameArea.replaceChildren(levelPanel);
    return;
  }
  if (station.id === 'knots') {
    levelPanel.append(element('p', 'Заданий: 6'));
    const start = element('button', 'Начать', 'button');
    const playableGame = station.games.find(game => game.mode === level.mode);
    start.addEventListener('click', () => startGame(playableGame));
    levelPanel.append(start);
    gameArea.replaceChildren(levelPanel);
    return;
  }
  const levelGames = station.games.filter(game => game.mode === level.mode);
  if (!levelGames.length) {
    levelPanel.append(element('p', 'Задания для этого уровня появятся позже.'));
  } else {
    for (const game of levelGames) {
      for (const item of game.tasks || [game]) {
        const task = element('button', item.title, 'answer');
        task.addEventListener('click', () => startGame(item));
        levelPanel.append(task);
      }
    }
  }
  gameArea.replaceChildren(levelPanel);
}

function startGame(game) {
  let index = 0;
  let score = 0;
  const panel = element('article', '', 'panel');
  gameArea.replaceChildren(panel);

  function showQuestion() {
    const question = game.questions[index];
    const title = element('h3', question.text);
    title.tabIndex = -1;
    panel.replaceChildren(element('p', `Задание ${index + 1} из ${game.questions.length}`, 'kicker'), title);
    if (question.image) {
      const picture = element('img', '', 'question-image');
      picture.src = question.image.src;
      picture.alt = question.image.alt;
      panel.append(picture);
    }
    const answers = element('div', '', 'answers');
    const feedback = element('p', '', 'feedback');
    feedback.setAttribute('role', 'status');
    feedback.tabIndex = -1;
    const next = element('button', index + 1 === game.questions.length ? 'Посмотреть результат' : 'Следующее задание', 'button');
    next.hidden = true;
    next.addEventListener('click', () => {
      index += 1;
      if (index < game.questions.length) showQuestion();
      else showResult();
    });
    if (question.type === 'input') {
      const input = document.createElement('input');
      input.className = 'text-answer';
      input.placeholder = question.open ? 'Напиши свой ответ' : 'Введи расшифровку';
      input.autocomplete = 'off';
      const check = element('button', 'Проверить ответ', 'button');
      check.addEventListener('click', () => {
        const normalize = value => value.toLowerCase().replace(/[.,;:()«»"']/g, '').replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
        const correct = question.open ? input.value.trim().length > 0 : normalize(input.value) === normalize(question.answer);
        if (correct) score += 1;
        input.disabled = true;
        feedback.textContent = question.open
          ? `Ответ записан. Пример установки: ${question.answer} ${question.explanation}`
          : (correct ? 'Верно. ' : `Правильный ответ: ${question.answer}. `) + question.explanation;
        check.hidden = true;
        next.hidden = false;
        feedback.focus();
      });
      answers.append(input, check);
    } else if (question.type === 'image-choice') {
      question.imageOptions.forEach((option, answerIndex) => {
        const button = element('button', '', 'answer image-answer');
        const picture = element('img', '', 'choice-image');
        picture.src = option.src;
        picture.alt = option.label;
        button.append(picture);
        if (question.showLabels !== false) button.append(element('span', option.label));
        button.addEventListener('click', () => {
          const correct = answerIndex === question.correct;
          if (correct) score += 1;
          for (const answer of answers.children) answer.disabled = true;
          answers.children[question.correct].classList.add('correct');
          if (!correct) button.classList.add('incorrect');
          feedback.textContent = (correct ? 'Верно. ' : 'Правильная фотография отмечена. ') + question.explanation;
          next.hidden = false;
          feedback.focus();
        });
        answers.append(button);
      });
    } else question.options.forEach((option, answerIndex) => {
      const button = element('button', option, 'answer');
      button.addEventListener('click', () => {
        const correct = answerIndex === question.correct;
        if (correct) score += 1;
        for (const answer of answers.children) answer.disabled = true;
        answers.children[question.correct].classList.add('correct');
        if (!correct) button.classList.add('incorrect');
        feedback.textContent = (correct ? 'Верно. ' : 'Правильный ответ: ' + question.options[question.correct] + '. ') + question.explanation;
        next.hidden = false;
        feedback.focus();
      });
      answers.append(button);
    });
    panel.append(answers, feedback, next);
    title.focus();
  }

  function showResult() {
    const title = element('h3', 'Игра пройдена');
    title.tabIndex = -1;
    const retry = element('button', 'Сыграть ещё раз', 'button');
    retry.addEventListener('click', () => startGame(game));
    const others = element('button', 'К списку игр', 'answer');
    others.addEventListener('click', renderRoute);
    const actions = element('div', '', 'actions');
    actions.append(retry, others);
    panel.replaceChildren(title, element('p', `Верных ответов: ${score} из ${game.questions.length}`), actions);
    title.focus();
  }

  showQuestion();
}

window.addEventListener('hashchange', renderRoute);
renderRoute();
