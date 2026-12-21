import {
  Player, Warrior, Archer, Mage, Dwarf, Crossbowman, Demiurge
} from '../src/players/index.js';
import { Arm, Knife } from '../src/weapons/index.js';
import { Battle, createPlayers, play } from '../src/game.js';

beforeEach(() => {
  jest.spyOn(Math, 'random').mockReturnValue(0.4);
});

test('Шаг ограничен скоростью, направление задаётся знаком', () => {
  const warrior = new Warrior(6, 'Ратмир');
  warrior.moveLeft(5);
  expect(warrior.position).toBe(4);
  warrior.moveRight(2);
  expect(warrior.position).toBe(6);

  warrior.move(1);
  expect(warrior.position).toBe(7);
  warrior.move(-10);
  expect(warrior.position).toBe(5);
  warrior.move(0);
  expect(warrior.position).toBe(5);
});

test('Равенства порогу недостаточно для блока или уклонения', () => {
  const player = new Player(0, 'Ива');
  const luck = jest.spyOn(player, 'getLuck').mockReturnValue(0.9);
  expect(player.isAttackBlocked()).toBe(false);
  luck.mockReturnValue(0.91);
  expect(player.isAttackBlocked()).toBe(true);

  luck.mockReturnValue(0.92);
  expect(player.dodged()).toBe(false);
  luck.mockReturnValue(0.93);
  expect(player.dodged()).toBe(true);
});

test('При блоке удар приходится по оружию, уклонение уже не проверяется', () => {
  const warrior = new Warrior(0, 'Ратмир');
  jest.spyOn(warrior, 'isAttackBlocked').mockReturnValue(true);
  const dodge = jest.spyOn(warrior, 'dodged');

  warrior.takeAttack(32);
  expect(warrior.life).toBe(120);
  expect(warrior.weapon.durability).toBe(468);
  expect(dodge).not.toHaveBeenCalled();

  warrior.takeAttack(0);
  warrior.takeAttack(-5);
  expect(warrior.weapon.durability).toBe(468);

  warrior.takeAttack(500);
  expect(warrior.weapon).toBeInstanceOf(Knife);
});

test('Уклонение сохраняет здоровье, ману и оружие', () => {
  const mage = new Mage(0, 'Велес');
  jest.spyOn(mage, 'dodged').mockReturnValue(true);
  mage.takeAttack(40);
  expect(mage.life).toBe(70);
  expect(mage.magic).toBe(100);
  expect(mage.weapon.durability).toBe(300);
});

test.each(createPlayers())('$description меняет сломанное оружие на нож, затем на руку', player => {
  const weapon = player.weapon;
  player.checkWeapon();
  expect(player.weapon).toBe(weapon);

  weapon.takeDamage(weapon.durability);
  player.checkWeapon();
  expect(player.weapon).toBeInstanceOf(Knife);
  player.weapon.takeDamage(300);
  player.checkWeapon();
  expect(player.weapon).toBeInstanceOf(Arm);
});

test('Атака вне досягаемости не изнашивает оружие', () => {
  const warrior = new Warrior(0, 'Ратмир');
  const enemy = new Archer(2, 'Ива');
  warrior.tryAttack(enemy);
  expect(enemy.life).toBe(80);
  expect(warrior.weapon.durability).toBe(500);

  warrior.moveRight(1);
  warrior.tryAttack(enemy);
  expect(enemy.life).toBe(62.5);
  expect(warrior.weapon.durability).toBe(495);
});

test('Износ учитывается до расчёта урона, поломка приводит к смене оружия', () => {
  const warrior = new Warrior(0, 'Ратмир');
  const enemy = new Player(1, 'Ива');
  warrior.weapon.takeDamage(350);
  warrior.tryAttack(enemy);
  expect(enemy.life).toBe(100 - (10 + 12.5) * 0.5);

  warrior.weapon.takeDamage(144);
  warrior.tryAttack(enemy);
  expect(warrior.weapon).toBeInstanceOf(Knife);
});

test('На одной клетке происходит один двойной удар и сдвиг вправо', () => {
  const warrior = new Warrior(2, 'Ратмир');
  const enemy = new Archer(2, 'Ива');
  const receive = jest.spyOn(enemy, 'takeAttack');
  warrior.tryAttack(enemy);
  expect(receive).toHaveBeenCalledTimes(1);
  expect(receive).toHaveBeenCalledWith(35);
  expect(enemy.position).toBe(3);
  expect(enemy.life).toBe(45);
});

test('Целью становится самый слабый живой соперник, даже если у самого игрока меньше жизни', () => {
  const [warrior, archer, mage] = createPlayers();
  mage.takeDamage(200);
  warrior.takeDamage(110);
  const other = new Archer(1, 'Мирон');
  const players = [
    mage,
    warrior,
    archer,
    other
  ];

  expect(warrior.chooseEnemy(players)).toBe(archer);
  expect(warrior.turn([warrior, mage])).toBeNull();
});

test('Ход состоит из выбора цели, движения и атаки, если позволяет дальность', () => {
  const warrior = new Warrior(6, 'Ратмир');
  const mage = new Mage(1, 'Велес');
  const players = [warrior, mage];
  expect(warrior.turn(players).result).toBe('move');
  expect(warrior.position).toBe(4);
  expect(mage.life).toBe(70);

  const turn = warrior.turn(players);
  expect(warrior.position).toBe(2);
  expect(turn.damage).toBe(8.75);
  expect(turn.magicSpent).toBe(12);
  expect(turn.message).toContain('Ратмир → Велес');
});

test.each`
  Type           | step | damage
  ${Warrior}     | ${2} | ${26.25}
  ${Archer}      | ${1} | ${7.5}
  ${Mage}        | ${1} | ${4.875}
  ${Dwarf}       | ${2} | ${31.5}
  ${Crossbowman} | ${1} | ${8.625}
  ${Demiurge}    | ${1} | ${9}
`('$Type.name — ход с выбором слабейшего врага и атакой после перемещения', ({ Type, step, damage }) => {
  const fighter = new Type(0, 'Атакующий');
  const neighbor = new Player(1, 'Ближний');
  const target = new Player(3, 'Раненый');
  target.takeDamage(10);
  jest.spyOn(fighter, 'getLuck').mockReturnValue(0.75);

  const turn = fighter.turn([
    fighter,
    neighbor,
    target
  ]);

  expect(turn.enemy).toBe(target);
  expect(fighter.position).toBe(step);
  expect(turn.damage).toBeCloseTo(damage);
  expect(target.life).toBeCloseTo(90 - damage);
  expect(neighbor.life).toBe(100);
});

test('В журнал попадает фактический расход маны воина при полном поглощении удара', () => {
  const player = new Player(0, 'Ива');
  const warrior = new Warrior(2, 'Ратмир');
  warrior.life = 50;
  jest.spyOn(warrior, 'getLuck').mockReturnValue(0.85);

  const turn = player.turn([player, warrior]);
  expect(turn.damage).toBe(0);
  expect(turn.magicSpent).toBe(5.5);
  expect(turn.message).toContain('защита маной');
});

test('Погибший до своего хода пропускается, каждый живой ходит раз за раунд', () => {
  const players = createPlayers().slice(0, 3);
  const [warrior, archer, mage] = players;
  archer.life = 1;
  const battle = new Battle(players);

  expect(battle.playNextTurn().player).toBe(warrior);
  expect(archer.isDead()).toBe(true);
  expect(battle.playNextTurn().player).toBe(mage);
  expect(battle.round).toBe(1);
  expect(battle.playNextTurn().player).toBe(warrior);
  expect(battle.round).toBe(2);
});

test('Полный бой возвращает единственного выжившего и выводит его имя', () => {
  const players = createPlayers();
  const log = jest.fn();
  const winner = play(players, log);
  expect(players.filter(player => !player.isDead())).toEqual([winner]);
  expect(log).toHaveBeenLastCalledWith(expect.stringContaining(winner.name));
  expect(players).toHaveLength(6);
});

test('Если нет пары соперников, бой завершается без ходов', () => {
  const log = jest.fn();
  expect(play([], log)).toBeNull();
  const player = new Player(0, 'Мирон');
  expect(play([player], log)).toBe(player);
  expect(log).toHaveBeenCalledTimes(2);
});

test('Постоянные блоки не приводят к бесконечному поединку', () => {
  Math.random.mockReturnValue(0.95);
  const log = jest.fn();
  const players = [
    new Player(0, 'Лада'),
    new Player(1, 'Ива')
  ];
  expect(play(players, log)).toBeNull();
  expect(log).toHaveBeenLastCalledWith(expect.stringContaining('Ничья'));
});

test('На нулевой дистанции базовый урон конечен, play по умолчанию пишет в консоль', () => {
  const player = new Player(0, 'Бран');
  expect(player.getDamage(0)).toBe(5.5);
  const log = jest.spyOn(console, 'log').mockImplementation(() => {});
  play([player]);
  expect(log).toHaveBeenCalledWith(expect.stringContaining('Бран'));
});
