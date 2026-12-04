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
const choicesFor = (item, group) => [item[1], ...group.filter(other => other !== item).sort(() => 0.5 - Math.random()).slice(0, 2).map(item => item[1])];
const makeTask = (group, level, number) => ({
  title: `Аббревиатуры · часть ${number}`,
  image: number < 2 ? `abbreviations-${number}.jpg` : 'abbreviations-1.jpg',
  questions: group.map((index, position) => {
    const item = abbreviations[index];
    const input = level === 'hard' || level === 'medium' && position >= Math.ceil(group.length / 2);
    return input
      ? { type: 'input', text: `Расшифруй аббревиатуру «${item[0]}».`, answer: item[1], explanation }
      : { text: `Выбери расшифровку «${item[0]}».`, options: choicesFor(item, group.map(i => abbreviations[i])), correct: 0, explanation };
  })
});
const abbreviationLevels = [
  { id: 'easy', title: 'Лёгкий уровень', description: 'Соотнеси каждую аббревиатуру с её расшифровкой.', mode: 'easy' },
  { id: 'medium', title: 'Средний уровень', description: 'Часть ответов выбери, остальные впиши самостоятельно.', mode: 'medium' },
  { id: 'hard', title: 'Сложный уровень', description: 'Полностью впиши расшифровку каждой аббревиатуры.', mode: 'hard' }
];

const stations = [
  {
    id: 'tactics', title: 'Тактика', icon: '⌖', color: 'lime',
    description: 'Разбор условий дистанции, составление тактики, распределение ролей и решение команды.',
    games: [
      { title: 'Перед стартом', demo: true, questions: [
        {
          text: 'Команда получила карту учебной дистанции. Что стоит сделать перед стартом?',
          options: ['Сразу побежать к ближайшей отметке', 'Вместе сверить порядок контрольных пунктов', 'Спрятать карту до финиша'],
          correct: 1,
          explanation: 'Когда все знают порядок контрольных пунктов, команде проще действовать согласованно.'
        },
        {
          text: 'У команды две минуты на подготовку. Как использовать это время?',
          options: ['Договориться о ролях и проверить общее снаряжение', 'Пусть каждый сам решит, чем займётся', 'Начать обсуждать роли после финиша'],
          correct: 0,
          explanation: 'Если заранее распределить роли, каждый будет понимать, за что отвечает.'
        }
      ] },
      ...abbreviationLevels.map(level => ({ ...level, tasks: taskGroups.map((group, i) => makeTask(group, level.mode, i + 1)) }))
    ],
    levels: abbreviationLevels
  },
  { id: 'knots', title: 'Узлы', icon: '∞', color: 'peach', description: 'Названия узлов, их назначение и распознавание по изображениям.', games: [], levels: abbreviationLevels },
  { id: 'aid', title: 'Первая помощь', icon: '+', color: 'blue', description: 'Учебные ситуации и задания по первой помощи.', games: [], levels: abbreviationLevels },
  { id: 'psychology', title: 'Психология', icon: '✳', color: 'lavender', description: 'Общение в команде, внимание и поддержка друг друга.', games: [], levels: abbreviationLevels }
];
