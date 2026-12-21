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
  back.addEventListener('click', () => station.isSubsection ? showSubsection(station, null) : renderRoute());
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
  // Подразделы ориентирования хранят игры непосредственно внутри уровня.
  // Для обычных разделов игры находятся на станции.
  const levelGames = (level.games || station.games || []).filter(game => !game.mode || game.mode === level.mode);
  if (station.isSubsection && levelGames.length) {
    const levelGame = { title: `${station.title} — ${level.title}`, shuffleAnswers: station.id === 'map-signs', questions: levelGames.flatMap(game => game.questions || []) };
    levelPanel.append(element('p', `Заданий: ${levelGame.questions.length}`));
    const start = element('button', 'Начать уровень', 'button');
    start.addEventListener('click', () => startGame(levelGame));
    levelPanel.append(start);
    gameArea.replaceChildren(levelPanel);
    return;
  }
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
  if (game.shuffleAnswers) {
    const firstPosition = Math.floor(Math.random() * 4);
    game = { ...game, questions: game.questions.map(question => {
      if (!question.options) return question;
      const options = [...question.options];
      for (let i = options.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [options[i], options[j]] = [options[j], options[i]];
      }
      if (question.type !== 'matching') {
        const correctAnswer = question.options[question.correct];
        const current = options.indexOf(correctAnswer);
        const position = (firstPosition + game.questions.indexOf(question)) % options.length;
        [options[current], options[position]] = [options[position], options[current]];
      }
      return { ...question, options, correct: question.type === 'matching' ? question.correct : options.indexOf(question.options[question.correct]) };
    }) };
  }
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
    if (question.type === 'matching') {
      const picks = [];
      question.cards.forEach((card, cardIndex) => {
        const row = element('div', '', 'matching-card');
        const picture = element('img', '', 'choice-image');
        picture.src = card.image.src; picture.alt = card.image.alt;
        row.append(picture);
        const choices = element('div', '', 'answers');
        question.options.forEach(option => {
          const button = element('button', option, 'answer');
          button.addEventListener('click', () => { picks[cardIndex] = option; for (const b of choices.children) b.classList.remove('selected'); button.classList.add('selected'); });
          choices.append(button);
        });
        row.append(choices); answers.append(row);
      });
      const check = element('button', 'Проверить сопоставление', 'button');
      check.addEventListener('click', () => { const correct = question.cards.every((card, i) => picks[i] === card.answer); if (correct) score += 1; check.disabled = true; feedback.textContent = (correct ? 'Все соответствия верны. ' : 'Есть ошибки. Правильные названия отмечены в объяснении. ') + question.explanation; next.hidden = false; feedback.focus(); });
      answers.append(check);
    } else if (question.type === 'input') {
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
    saveGameResult(game.title || 'Задание', score, game.questions.length);
    title.focus();
  }

  showQuestion();
}

window.addEventListener('hashchange', renderRoute);
renderRoute();

const accountArea = document.querySelector('#account-area');
const accountPanel = document.querySelector('#account-panel');
const db = window.SUPABASE_CONFIG && window.supabase ? window.supabase.createClient(window.SUPABASE_CONFIG.url, window.SUPABASE_CONFIG.key) : null;
let currentUser = null;

function renderAccount() {
  if (!accountArea || !db) return;
  accountArea.replaceChildren();
  const button = element('button', currentUser ? 'Личный кабинет' : 'Войти / регистрация', 'account-button');
  button.addEventListener('click', () => { accountPanel.hidden = false; renderAccountPanel(); });
  accountArea.append(button);
}
function renderAccountPanel() {
  accountPanel.replaceChildren();
  const close = element('button', '× Закрыть', 'back-button');
  close.addEventListener('click', () => { accountPanel.hidden = true; });
  accountPanel.append(close, element('h3', currentUser ? 'Личный кабинет' : 'Вход участника'));
  if (!currentUser) {
    const email = document.createElement('input'); email.className = 'text-answer'; email.placeholder = 'Электронная почта';
    const password = document.createElement('input'); password.className = 'text-answer'; password.type = 'password'; password.placeholder = 'Пароль';
    const nickname = document.createElement('input'); nickname.className = 'text-answer'; nickname.placeholder = 'Никнейм для регистрации';
    const status = element('p', '', 'feedback');
    const login = element('button', 'Войти', 'button');
    const signup = element('button', 'Зарегистрироваться', 'answer');
    login.addEventListener('click', async () => { const { error } = await db.auth.signInWithPassword({ email: email.value, password: password.value }); status.textContent = error ? error.message : 'Вход выполнен.'; });
    signup.addEventListener('click', async () => { const { error } = await db.auth.signUp({ email: email.value, password: password.value, options: { data: { nickname: nickname.value || 'Участник' } } }); status.textContent = error ? error.message : 'Проверьте почту для подтверждения регистрации.'; });
    accountPanel.append(email, password, nickname, login, signup, status);
    return;
  }
  accountPanel.append(element('p', `Почта: ${currentUser.email}`));
  const profileName = element('h4', 'Профиль');
  const nickname = document.createElement('input'); nickname.className = 'text-answer'; nickname.placeholder = 'Никнейм';
  const saveName = element('button', 'Сохранить никнейм', 'answer');
  const profileStatus = element('p', '', 'feedback');
  saveName.addEventListener('click', async () => { const value = nickname.value.trim() || 'Участник'; const { error } = await db.from('profiles').update({ nickname: value }).eq('id', currentUser.id); profileStatus.textContent = error ? error.message : 'Никнейм сохранён.'; });
  const stats = element('div', 'Загрузка статистики…', 'panel');
  const history = element('div', '', 'answers');
  db.from('profiles').select('nickname').eq('id', currentUser.id).maybeSingle().then(({ data }) => { nickname.value = data?.nickname || 'Участник'; });
  db.from('results').select('game_title,score,total,completed_at').order('completed_at', { ascending: false }).limit(20).then(({ data }) => {
    const items = data || []; const points = items.reduce((sum, item) => sum + item.score, 0);
    stats.textContent = `Баллы: ${points} · Пройдено заданий: ${items.length}`;
    items.forEach(item => history.append(element('p', `${item.game_title}: ${item.score}/${item.total}`)));
  });
  const rating = element('button', 'Показать общий рейтинг', 'answer');
  rating.addEventListener('click', async () => { const { data } = await db.from('leaderboard').select('nickname,points,completed_games').limit(20); history.replaceChildren(...(data || []).map((item, i) => element('p', `${i + 1}. ${item.nickname}: ${item.points} баллов`))); });
  const logout = element('button', 'Выйти', 'answer');
  logout.addEventListener('click', async () => { await db.auth.signOut(); currentUser = null; renderAccount(); renderAccountPanel(); });
  accountPanel.append(profileName, nickname, saveName, profileStatus, stats, element('h4', 'История прохождения'), history, rating, logout);
}
async function saveGameResult(gameTitle, score, total) {
  if (!db || !currentUser) return;
  await db.from('results').insert({ user_id: currentUser.id, game_title: gameTitle, score, total });
}
if (db) {
  db.auth.getSession().then(({ data }) => { currentUser = data.session?.user || null; renderAccount(); });
  db.auth.onAuthStateChange((_event, session) => { currentUser = session?.user || null; renderAccount(); });
}
