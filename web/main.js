import { Battle, createPlayers } from '../src/game.js';
import scene from './arena.png';
import warrior from './heroes/Warrior.svg';
import archer from './heroes/Archer.svg';
import mage from './heroes/Mage.svg';
import dwarf from './heroes/Dwarf.svg';
import crossbowman from './heroes/Crossbowman.svg';
import demiurge from './heroes/Demiurge.svg';

const portraits = {
  Воин: warrior,
  Лучник: archer,
  Маг: mage,
  Гном: dwarf,
  Арбалетчик: crossbowman,
  Демиург: demiurge
};

const abilities = {
  Воин: 'При запасе здоровья ниже половины и удаче выше 0,8 поглощает урон маной.',
  Лучник: 'Чем дальше цель, тем сильнее выстрел. Предел задаёт дальность оружия.',
  Маг: 'Пока осталось больше половины маны, тратит 12 единиц на защиту от половины урона.',
  Гном: 'Наследует защиту воина. При удаче выше 0,5 вдвое ослабляет каждое шестое попадание.',
  Арбалетчик: 'Как и лучник, сильнее бьёт издалека. Длинный лук достаёт до четвёртой клетки.',
  Демиург: 'Наследует защиту мага. При наличии маны и удаче выше 0,6 наносит в 1,5 раза больше урона.'
};

const field = document.querySelector('#field');
const actors = document.querySelector('#actors');
const roster = document.querySelector('#roster');
const log = document.querySelector('#log');
const auto = document.querySelector('#auto');
const once = document.querySelector('#once');
const banner = document.querySelector('#winner');
const dialog = document.querySelector('dialog');
const views = new Map();

let battle;
let timer = null;
let speed = 1;
let turns = 0;

document.documentElement.style.setProperty('--scene', `url("${scene}")`);
field.style.backgroundImage = 'var(--scene)';

function createView(player) {
  const card = document.querySelector('#card').content.firstElementChild.cloneNode(true);
  card.querySelector('img').src = portraits[player.description];
  card.querySelector('b').textContent = player.name;
  card.querySelector('small').textContent = player.description;
  card.addEventListener('click', () => showStats(player));
  roster.append(card);

  const actor = document.createElement('div');
  actor.className = 'actor';
  const label = document.createElement('span');
  label.textContent = player.name;
  label.append(document.createElement('i'));
  actor.append(label, card.querySelector('img').cloneNode());
  actors.append(actor);
  views.set(player, { card, actor });
}

function updateMeter(meter, title, value, max) {
  meter.querySelector('i').style.width = `${value / max * 100}%`;
  meter.querySelector('em').textContent = Math.ceil(value);
  meter.title = `${title} — ${Math.ceil(value)} из ${max}`;
  meter.setAttribute('aria-label', meter.title);
}

function updateRoster(active) {
  for (const [player, { card, actor }] of views) {
    card.classList.toggle('dead', player.isDead());
    card.classList.toggle('active', active === player);
    actor.classList.toggle('active', active === player);
    actor.hidden = player.isDead();
    actor.querySelector('i').style.width = `${player.life / player.maxLife * 100}%`;
    updateMeter(card.querySelector('.hp'), 'Здоровье', player.life, player.maxLife);
    updateMeter(card.querySelector('.mp'), 'Мана', player.magic, player.maxMagic);
  }
}

// Раздвигаем близкие фигуры только на экране. Игровые координаты остаются прежними.
function placeActors() {
  const alive = battle.survivors.sort((first, second) => first.position - second.position);
  const center = (alive[0].position + alive.at(-1).position) / 2;
  const gap = Math.min(16, 110 * views.get(alive[0]).actor.offsetWidth / field.clientWidth);
  let edge = 9;

  alive.forEach((player, index) => {
    const { actor } = views.get(player);
    const target = 50 + (player.position - center) * 82 / 15;
    const limit = 91 - (alive.length - index - 1) * gap;
    const left = Math.max(edge, Math.min(target, limit));
    actor.style.left = `${left}%`;
    actor.classList.toggle('left', left > 50);
    edge = left + gap;
  });
}

function showEffect(turn) {
  if (turn.result === 'move' || turn.enemy.isDead()) {
    return;
  }

  const labels = {
    hit: turn.damage ? '−' + turn.damage.toFixed(1) : 'Мана',
    dodge: 'Уворот',
    block: 'Блок'
  };

  const effect = document.createElement('strong');
  effect.textContent = labels[turn.result];
  views.get(turn.enemy).actor.append(effect);
  effect.addEventListener('animationend', () => effect.remove());
}

function addEntry(title, message) {
  log.querySelector('.intro')?.remove();
  const entry = document.createElement('li');
  const heading = document.createElement('b');
  heading.textContent = title;
  entry.append(heading, message);
  log.prepend(entry);
  log.scrollTop = 0;
}

function updateControls() {
  const finished = battle.winner || battle.isDraw;
  const icon = timer ? '#pause' : '#play';
  let label = turns ? 'Продолжить' : 'Начать бой';
  if (finished) {
    label = 'Новый бой';
  }

  auto.querySelector('use').setAttribute('href', icon);
  auto.querySelector('span').textContent = timer ? 'Пауза' : label;
  once.disabled = Boolean(timer || finished);
}

function pause() {
  clearInterval(timer);
  timer = null;
  updateControls();
}

function playNextTurn() {
  const turn = battle.playNextTurn();
  if (!turn) {
    return;
  }

  turns++;
  document.querySelector('#round').textContent = `Раунд ${battle.round}`;
  document.querySelector('#alive').textContent = `В бою ${battle.survivors.length} из ${views.size}`;
  addEntry(`Раунд ${battle.round} · Ход ${turns}`, turn.message);
  updateRoster(turn.player);
  placeActors();
  showEffect(turn);

  if (battle.winner || battle.isDraw) {
    pause();
    banner.textContent = battle.isDraw ? 'Ничья' : 'Победитель — ' + battle.winner.name;
    banner.hidden = false;
    addEntry('Бой окончен', banner.textContent);
    return;
  }

  updateControls();
}

function start() {
  clearInterval(timer);
  timer = setInterval(playNextTurn, 1100 / speed);
  updateControls();
}

function reset() {
  battle = new Battle(createPlayers());
  turns = 0;
  pause();
  views.clear();
  actors.replaceChildren();
  roster.replaceChildren();
  battle.players.forEach(createView);
  updateRoster(null);
  placeActors();

  document.querySelector('#round').textContent = 'Раунд 1';
  document.querySelector('#alive').textContent = `В бою ${views.size} из ${views.size}`;
  banner.hidden = true;
  log.innerHTML = '<li class="intro"><b>Бойцы заняли позиции</b><p>Запустите бой или сделайте один ход. Здесь появятся результаты атак.</p></li>';
}

function openDialog(title) {
  pause();
  document.querySelector('#modal-title').textContent = title;
  dialog.showModal();
}

function showStats(player) {
  const weapon = player.weapon;
  const data = {
    'Здоровье': `${Math.ceil(player.life)} из ${player.maxLife}`,
    'Мана': `${Math.ceil(player.magic)} из ${player.maxMagic}`,
    'Позиция': player.position,
    'Скорость': player.speed,
    'Атака': player.attack,
    'Ловкость': player.agility,
    'Удача': player.luck,
    'Оружие': weapon.name,
    'Урон оружия': weapon.getDamage(),
    'Дальность': weapon.range,
    'Прочность': weapon.durability === Infinity ? '∞' : `${Math.ceil(weapon.durability)} из ${weapon.initDurability}`
  };

  const stats = document.createElement('dl');
  for (const [key, value] of Object.entries(data)) {
    const term = document.createElement('dt');
    const detail = document.createElement('dd');
    term.textContent = key;
    detail.textContent = value;
    stats.append(term, detail);
  }

  const description = document.createElement('p');
  description.textContent = abilities[player.description];
  document.querySelector('#modal-body').replaceChildren(description, stats);
  openDialog(`${player.name} · ${player.description}`);
}

document.querySelector('#help').addEventListener('click', () => {
  document.querySelector('#modal-body').innerHTML = `
    <p>Побеждает последний оставшийся в живых. За раунд каждый живой боец ходит один раз.</p>
    <p>Боец идёт к сопернику с наименьшим запасом здоровья и атакует, если хватает дальности. На одной клетке удар удваивается и отбрасывает цель вправо.</p>
    <p>При блоке урон принимает оружие. При уклонении удар проходит мимо. Сломанное оружие сменяется ножом, затем остаётся рука.</p>
    <p>Зелёная шкала показывает здоровье, синяя — ману. Нажмите на карточку, чтобы поставить бой на паузу и увидеть характеристики.</p>`;
  openDialog('Правила боя');
});

auto.addEventListener('click', () => {
  if (timer) {
    pause();
    return;
  }

  if (battle.winner || battle.isDraw) {
    reset();
  }

  start();
  playNextTurn();
});

for (const button of document.querySelectorAll('#speed button')) {
  button.addEventListener('click', () => {
    document.querySelector('#speed [aria-pressed=true]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    speed = Number(button.dataset.speed);
    if (timer) {
      start();
    }
  });
}

once.addEventListener('click', playNextTurn);
document.querySelector('#restart').addEventListener('click', reset);
window.addEventListener('resize', placeActors);
reset();
