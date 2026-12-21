// Вопросы разделов. Для свободного ответа допустимы несколько вариантов написания.
const abbreviations = [
  ['БЗ', 'безопасная зона'], ['ВКС', 'верхняя командная страховка'], ['ВСВ', 'верхняя судейская верёвка'],
  ['ВСС', 'верхняя судейская страховка'], ['ЗЗК', 'зона, запрещённая для касания'], ['ЗО', 'зона отсечки'],
  ['ИС', 'исходная сторона'], ['КВ', 'контрольное время'], ['КЛ', 'контрольная линия'],
  ['КОД', 'коридор обратного движения'], ['КП', 'контрольный пункт'], ['ОКВ', 'общее контрольное время'],
  ['ОЗ', 'опасная зона'], ['ПКВ', 'промежуточное контрольное время'], ['ПОД', 'перила обратного движения'],
  ['ПП', 'пункт питания'], ['ППС', 'промежуточный пункт страховки'], ['РЗ', 'рабочая зона'],
  ['СП', 'смотровая площадка'], ['ТО', 'точка опоры'], ['ТП', 'технический приём'], ['ЦС', 'целевая сторона']
];
const taskGroups = [[0, 1, 2, 3, 4, 5, 6], [7, 8, 9, 10, 11, 12, 13], [14, 15, 16, 17, 18, 19, 20, 21]];
const explanation = 'Вспомни обозначения спортивной туристской дистанции и проверь формулировку по учебным материалам.';
const choicesFor = (item, group, position) => {
  const choices = [item[1], ...group.filter(other => other !== item).sort(() => 0.5 - Math.random()).slice(0, 2).map(item => item[1])];
  const offset = (position + 1) % choices.length;
  return choices.slice(offset).concat(choices.slice(0, offset));
};
const makeTask = (group, level, number) => ({
  title: `Аббревиатуры · часть ${number}`,
  image: number < 2 ? `abbreviations-${number}.jpg` : 'abbreviations-1.jpg',
  questions: group.map((index, position) => {
    const item = abbreviations[index];
    const input = level === 'hard' || level === 'medium' && position >= Math.ceil(group.length / 2);
    if (input) return { type: 'input', text: `Расшифруй аббревиатуру «${item[0]}».`, answer: item[1], explanation };
    const options = choicesFor(item, group.map(i => abbreviations[i]), position);
    return { text: `Выбери расшифровку «${item[0]}».`, options, correct: options.indexOf(item[1]), explanation };
  })
});
const abbreviationLevels = [
  { id: 'easy', title: 'Лёгкий уровень', description: 'Соотнеси каждую аббревиатуру с её расшифровкой.', mode: 'easy' },
  { id: 'medium', title: 'Средний уровень', description: 'Часть ответов выбери, остальные впиши самостоятельно.', mode: 'medium' },
  { id: 'hard', title: 'Сложный уровень', description: 'Полностью впиши расшифровку каждой аббревиатуры.', mode: 'hard' }
];
const psychologyLevels = [
  { ...abbreviationLevels[0] },
  { ...abbreviationLevels[1] },
  { id: 'hard', title: 'Сложный уровень', description: 'Выбери правильные психологические установки перед каждой дистанцией.', mode: 'hard' }
];
const psychologyHardGame = {
  mode: 'hard',
  title: 'Установки перед дистанцией',
  questions: [
    {
      text: 'Какие установки должны быть в голове у спортсмена перед личной дистанцией по спортивному туризму?',
      type: 'input', open: true, answer: 'Сосредоточиться на своих действиях, соблюдать безопасность, работать спокойно и уверенно.',
      explanation: 'На личной дистанции важны концентрация, безопасность, темп и уверенное выполнение приёмов.'
    },
    {
      text: 'Какие установки должны быть у спортсмена перед дистанцией «Связка» по спортивному туризму?',
      type: 'input', open: true, answer: 'Доверять партнёру, поддерживать связь, согласовывать действия и отвечать за общий результат.',
      explanation: 'В связке результат зависит от доверия, постоянной связи и согласованных действий двух спортсменов.'
    },
    {
      text: 'Какие установки должны быть у спортсмена перед дистанцией «Группа» по спортивному туризму?',
      type: 'input', open: true, answer: 'Соблюдать командный план, помогать участникам, поддерживать связь и сохранять спокойствие.',
      explanation: 'На групповой дистанции важны командная тактика, взаимопомощь, связь и общая безопасность.'
    },
    {
      text: 'Каких установок должен придерживаться спортсмен по спортивному ориентированию на дистанции?',
      type: 'input', open: true, answer: 'Сохранять спокойствие, внимательно читать карту, контролировать направление и темп, принимать решения самостоятельно и безопасно.',
      explanation: 'В ориентировании важны спокойствие, работа с картой и компасом, контроль маршрута и обдуманные решения.'
    }
  ]
};
const tacticSections = [
  { id: 'rules', title: 'Правила вида спорта', levels: abbreviationLevels, games: abbreviationLevels.map(level => ({ ...level, tasks: taskGroups.map((group, i) => makeTask(group, level.mode, i + 1)) })) },
  { id: 'personal-tactics', title: 'Составь себе тактику', levels: abbreviationLevels.map(level => ({ ...level, subtopics: ['Личная дистанция', 'Связка', 'Группа'] })), games: [] },
  { id: 'system', title: 'Собери свою систему', levels: abbreviationLevels, games: [] },
  { id: 'kit', title: 'Собери комплект на дистанцию', levels: abbreviationLevels, games: [] },
  { id: 'rope-lengths', title: 'Посчитай длины верёвок', levels: abbreviationLevels, games: [] }
];
tacticSections.forEach(section => { section.isSubsection = true; });
const orientationSymbols = [
  ['дорога', 'шоссе или улучшенная дорога'], ['тропинка', 'небольшая линейная тропа'],
  ['лес', 'зелёная область растительности'], ['река', 'синяя линейная водная преграда'],
  ['болото', 'синяя область с болотным рисунком'], ['группа камней', 'скопление чёрных треугольников'],
  ['холм', 'замкнутые горизонтали'], ['контрольный пункт', 'красный круг с номером']
];
const orientationPairs = Array.from({ length: 8 }, (_, i) => ({
  image: i < 4 ? 'orient-pairs-1.jpg' : 'orient-pairs-2.jpg',
  label: `Пара ${i + 1}`
}));
const rotatedOptions = (values, index) => values.slice(index % values.length).concat(values.slice(0, index % values.length));
const orientationEasy = [
  ...orientationSymbols.slice(0, 6).map((item, i) => ({ title: `Знак ${i + 1}`, questions: [{ type: 'input', text: `Что обозначает знак «${item[0]}»?`, image: { src: './orient-legend.png', alt: 'Легенда условных знаков спортивной карты' }, answer: item[1], open: true, explanation: `На карте этот знак обозначает: ${item[1]}.` }] })),
  ...Array.from({ length: 6 }, (_, i) => ({ title: `Найди пару ${i + 1}`, questions: [{ text: 'Какой фрагмент карты соответствует изображённой местности?', image: { src: `./${orientationPairs[i].image}`, alt: 'Пары местности и фрагментов карты' }, options: rotatedOptions(['A', 'B', 'C', 'D'], i), correct: i % 4, explanation: 'Сравни объекты местности: дороги, деревья, камни и положение контрольного пункта.' }] }))
];
const orientationMedium = [
  ...Array.from({ length: 6 }, (_, i) => ({ title: `Местность и карта ${i + 1}`, questions: [{ text: 'Выбери описание фрагмента карты.', image: { src: `./${orientationPairs[i].image}`, alt: 'Фрагменты спортивной карты' }, options: rotatedOptions(orientationSymbols.slice(0, 6).map(x => x[0]), i), correct: i % 6, explanation: 'Ориентируйся на условные знаки и характерные объекты.' }] })),
  ...Array.from({ length: 6 }, (_, i) => ({ title: `Маршрут до КП ${i + 1}`, questions: [{ text: 'Какой вариант движения к КП будет наиболее логичным?', image: { src: './orient-map-pairs.png', alt: 'Карта с контрольными пунктами' }, options: ['по читаемой тропе и обходя опасную зону', 'напрямик через водоём', 'в сторону от контрольного пункта'], correct: 0, explanation: 'Выбирай безопасный и читаемый маршрут, постоянно сверяясь с картой.' }] }))
];
const orientationHard = [
  ...orientationSymbols.slice(0, 6).map(item => ({ title: `Опиши знак: ${item[0]}`, questions: [{ type: 'input', open: true, text: `Самостоятельно объясни, как на карте обозначается «${item[0]}».`, image: { src: './orient-legend.png', alt: 'Легенда условных знаков' }, answer: item[1], explanation: `Пример ответа: ${item[1]}.` }] })),
  ...Array.from({ length: 6 }, (_, i) => ({ title: `План маршрута ${i + 1}`, questions: [{ type: 'input', open: true, text: 'Опиши порядок действий спортсмена от старта до КП: что он проверит на карте и как выберет путь?', image: { src: './orient-map-pairs.png', alt: 'Карта спортивного ориентирования' }, answer: 'Определить направление, сверить ориентиры, выбрать безопасный маршрут и контролировать своё положение.', explanation: 'Хороший ответ включает направление, ориентиры, безопасность и контроль местоположения.' }] }))
];
const orientationLevels = [
  { id: 'easy', title: 'Лёгкий уровень', description: 'Узнай условные знаки и найди соответствующую пару местности и карты.', mode: 'easy', games: orientationEasy },
  { id: 'medium', title: 'Средний уровень', description: 'Подбери описание карты и выбери безопасный маршрут до КП.', mode: 'medium', games: orientationMedium },
  { id: 'hard', title: 'Сложный уровень', description: 'Самостоятельно опиши знаки и составь план движения по карте.', mode: 'hard', games: orientationHard }
];
const easySigns = [
  ['orient-sign-highway.png', 'шоссе'], ['orient-sign-tower.png', 'вышка'], ['orient-sign-building.png', 'постройка'],
  ['orient-sign-lake.png', 'озеро'], ['orient-sign-trail.png', 'тропинка'], ['orient-sign-road.png', 'дорога']
];
const easyChoices = [
  ['шоссе', 'просека', 'овраг', 'болото'],
  ['тропинка', 'вышка', 'курган', 'река'],
  ['постройка', 'камень', 'мост', 'лес'],
  ['озеро', 'ручей', 'болото', 'родник'],
  ['тропинка', 'дорога', 'просека', 'граница леса'],
  ['дорога', 'шоссе', 'железная дорога', 'канал']
];
const mediumSigns = [
  ['orient-sign-rail.png', 'железная дорога'], ['orient-sign-open.png', 'открытое пространство'],
  ['orient-sign-footbridge.png', 'мостик пешеходный'], ['orient-sign-rocks.png', 'группа камней'],
  ['orient-sign-water.png', 'непроходимая река'], ['orient-sign-forest.png', 'лес']
];
const mediumNames = ['железная дорога', 'открытое пространство', 'мостик пешеходный', 'группа камней', 'непроходимая река', 'лес'];
const mediumMatchGroups = [
  [['orient-match-rail.png', 'железная дорога'], ['orient-match-open.png', 'открытое пространство'], ['orient-sign-easy-forest.png', 'легко проходимый лес']],
  [['orient-match-spring.png', 'родник'], ['orient-match-wall.png', 'преодолимая каменная стена'], ['orient-match-clearing.png', 'просека']]
];
const makeSymbolLevels = () => [
  { id: 'easy', title: 'Лёгкий уровень', description: 'Определи условный знак по его изображению.', mode: 'easy', games: easySigns.map((item, i) => ({ title: `Знак ${i + 1}`, questions: [{ text: 'Что означает этот знак?', image: { src: `./${item[0]}?v=5e052a2`, alt: 'Условный знак без подписи' }, options: easyChoices[i], correct: easyChoices[i].indexOf(item[1]), explanation: `Правильный ответ: ${item[1]}.` }] })) },
  { id: 'medium', title: 'Средний уровень', description: 'Сопоставь несколько изображений условных знаков с вариантами названий.', mode: 'medium', games: mediumMatchGroups.map((group, i) => ({ title: `Сопоставление знаков ${i + 1}`, questions: [{ type: 'matching', text: 'Сопоставь каждую карточку с правильным названием знака.', cards: group.map(item => ({ image: { src: `./${item[0]}`, alt: 'Условный знак без подписи' }, answer: item[1] })), options: group.map(item => item[1]).sort(() => 0.5 - Math.random()), explanation: 'Каждому изображению соответствует одно название.' }] })) },
  { id: 'hard', title: 'Сложный уровень', description: 'Самостоятельно объясни условные знаки спортивной карты.', mode: 'hard', games: orientationSymbols.slice(0, 6).map(item => ({ title: `Опиши знак: ${item[0]}`, questions: [{ type: 'input', open: true, text: `Что обозначает условный знак «${item[0]}»?`, image: { src: './orient-legend.png', alt: 'Легенда условных знаков' }, answer: item[1], explanation: `Пример ответа: ${item[1]}.` }] })) }
];
const makePairLevels = () => orientationLevels.map(level => {
  const games = Array.from({ length: 6 }, (_, i) => level.id === 'hard'
    ? ({ title: `Опиши пару ${i + 1}`, questions: [{ type: 'input', open: true, text: 'Опиши, какие объекты местности нужно найти на соответствующем фрагменте карты.', image: { src: `./${orientationPairs[i].image}`, alt: 'Пары местности и карты' }, answer: 'Сопоставить дороги, растительность, камни и положение КП.', explanation: 'Сравнивай характерные объекты и положение контрольного пункта.' }] })
    : ({ title: `Пара ${i + 1}`, questions: [{ text: 'Какой фрагмент карты соответствует изображённой местности?', image: { src: `./${orientationPairs[i].image}`, alt: 'Пары местности и карты' }, options: rotatedOptions(['A', 'B', 'C', 'D'], i), correct: i % 4, explanation: 'Сравни объекты местности и карты.' }] }));
  return { ...level, games };
});
const makeRouteLevels = () => [
  { id: 'easy', title: 'Лёгкий уровень', description: 'Выбери безопасный вариант движения к КП.', mode: 'easy', games: Array.from({ length: 6 }, (_, i) => ({ title: `Маршрут ${i + 1}`, questions: [{ text: 'Как лучше двигаться к контрольному пункту?', image: { src: './orient-map-pairs.png', alt: 'Карта с контрольными пунктами' }, options: ['по читаемой тропе, сверяясь с картой', 'напрямик через водоём', 'в сторону от КП'], correct: 0, explanation: 'Безопасный маршрут должен быть читаемым по карте.' }] })) },
  { id: 'medium', title: 'Средний уровень', description: 'Выбери лучший маршрут и объясни решение.', mode: 'medium', games: Array.from({ length: 6 }, (_, i) => ({ title: `Маршрут ${i + 1}`, questions: [{ text: 'Какой маршрут до КП выбрать с учётом ориентиров?', image: { src: './orient-map-pairs.png', alt: 'Карта с контрольными пунктами' }, options: ['через понятные ориентиры', 'через закрытую опасную зону', 'без сверки с картой'], correct: 0, explanation: 'Надёжный маршрут опирается на заметные ориентиры.' }] })) },
  { id: 'hard', title: 'Сложный уровень', description: 'Самостоятельно составь план движения от старта до КП.', mode: 'hard', games: Array.from({ length: 6 }, (_, i) => ({ title: `План маршрута ${i + 1}`, questions: [{ type: 'input', open: true, text: 'Опиши порядок действий спортсмена от старта до КП.', image: { src: './orient-map-pairs.png', alt: 'Карта спортивного ориентирования' }, answer: 'Определить направление, выбрать ориентиры, проложить безопасный маршрут и контролировать положение.', explanation: 'В ответе должны быть направление, ориентиры, безопасность и контроль местоположения.' }] })) }
];
const orientationSections = [
  { id: 'map-signs', title: 'Условные знаки', levels: makeSymbolLevels() },
  { id: 'map-pairs', title: 'Найди пару: местность и карта', levels: makePairLevels() },
  { id: 'route-control', title: 'Маршрут и контрольные пункты', levels: makeRouteLevels() }
];
orientationSections.forEach(section => { section.isSubsection = true; section.games = section.levels.flatMap(level => level.games); });
orientationSections.forEach(section => { section.isSubsection = true; });
const knotItems = [
  ['knot-eight.png', 'Проводник восьмёрка'],
  ['knot-austrian.png', 'Австрийский проводник'],
  ['knot-simple.png', 'Простой проводник'],
  ['knot-bayonet.png', 'Штык на опоре'],
  ['knot-bowline.png', 'Булинь на опоре'],
  ['knot-stirrup.png', 'Стремя на опоре']
];
const knotLevels = [
  { id: 'easy', title: 'Лёгкий уровень', description: 'Выбери название узла по фотографии.', mode: 'easy' },
  { id: 'medium', title: 'Средний уровень', description: 'По названию узла подбери фотографию.', mode: 'medium' },
  { id: 'hard', title: 'Сложный уровень', description: 'Самостоятельно назови каждый узел.', mode: 'hard' }
];
const makeKnotTasks = mode => knotItems.map((item, index) => {
  if (mode === 'hard') return { title: item[1], questions: [{ type: 'input', text: 'Как называется этот узел?', image: { src: `./${item[0]}`, alt: item[1] }, answer: item[1], explanation: 'Сверь форму узла с его названием.' }] };
  if (mode === 'medium') {
    const imageOptions = knotItems.map(other => ({ src: `./${other[0]}`, label: other[1] }));
    const offset = (index + 1) % imageOptions.length;
    const shuffled = imageOptions.slice(offset).concat(imageOptions.slice(0, offset));
    return { title: item[1], questions: [{ type: 'image-choice', text: `Выбери фотографию узла «${item[1]}».`, imageOptions: shuffled, showLabels: false, correct: shuffled.findIndex(option => option.label === item[1]), explanation: 'Сверь форму узла с его названием.' }] };
  }
  const options = [item[1], ...knotItems.filter(other => other !== item).map(other => other[1])];
  const offset = (index + 1) % options.length;
  const shuffled = options.slice(offset).concat(options.slice(0, offset));
  return { title: item[1], questions: [{ text: 'Выбери название узла по фотографии.', image: { src: `./${item[0]}`, alt: item[1] }, options: shuffled, correct: shuffled.indexOf(item[1]), explanation: 'Сверь форму узла с его названием.' }] };
});

const stations = [
  {
    id: 'tactics', title: 'Тактика', icon: '⌁', color: 'lime',
    description: 'Разбор условий дистанции, составление тактики, распределение ролей и решение команды.',
    games: [],
    subsections: tacticSections
  },
  { id: 'knots', title: 'Узлы', icon: '∞', color: 'peach', description: 'Названия узлов, их назначение и распознавание по изображениям.', games: knotLevels.map(level => ({ ...level, tasks: makeKnotTasks(level.mode), questions: makeKnotTasks(level.mode).flatMap(task => task.questions) })), levels: knotLevels },
  { id: 'aid', title: 'Первая помощь', icon: '+', color: 'blue', description: 'Учебные ситуации и задания по первой помощи.', games: [], levels: abbreviationLevels },
  { id: 'psychology', title: 'Психология', icon: '✳', color: 'lavender', description: 'Общение в команде, внимание и поддержка друг друга.', games: [psychologyHardGame], levels: psychologyLevels },
  { id: 'orienteering', title: 'Ориентирование', icon: '⌖', color: 'lime', description: 'Карта, компас, выбор маршрута и уверенное движение по дистанции.', games: orientationLevels.flatMap(level => level.games), levels: orientationLevels, subsections: orientationSections },
  { id: 'young-judge', title: 'Юный судья', icon: '✓', color: 'peach', description: 'Правила, объективность и внимательная работа судьи на дистанции.', games: [], levels: abbreviationLevels }
];
