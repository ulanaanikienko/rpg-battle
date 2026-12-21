import {
  Player, Warrior, Archer, Mage, Dwarf, Crossbowman, Demiurge
} from '../src/players/index.js';
import {
  Arm, Sword, Bow, Staff, Axe, LongBow, StormStaff
} from '../src/weapons/index.js';
import { createPlayers } from '../src/game.js';

test.each`
  description     | Type           | Parent     | WeaponType    | life   | magic  | speed | attack | agility | luck
  ${'Игрок'}      | ${Player}      | ${Player}  | ${Arm}        | ${100} | ${20}  | ${1}  | ${10}  | ${5}    | ${10}
  ${'Воин'}       | ${Warrior}     | ${Player}  | ${Sword}      | ${120} | ${20}  | ${2}  | ${10}  | ${5}    | ${10}
  ${'Лучник'}     | ${Archer}      | ${Player}  | ${Bow}        | ${80}  | ${35}  | ${1}  | ${5}   | ${10}   | ${10}
  ${'Маг'}        | ${Mage}        | ${Player}  | ${Staff}      | ${70}  | ${100} | ${1}  | ${5}   | ${8}    | ${10}
  ${'Гном'}       | ${Dwarf}       | ${Warrior} | ${Axe}        | ${130} | ${20}  | ${2}  | ${15}  | ${5}    | ${20}
  ${'Арбалетчик'} | ${Crossbowman} | ${Archer}  | ${LongBow}    | ${85}  | ${35}  | ${1}  | ${8}   | ${20}   | ${15}
  ${'Демиург'}    | ${Demiurge}    | ${Mage}    | ${StormStaff} | ${80}  | ${120} | ${1}  | ${6}   | ${8}    | ${12}
`('$description — наследование, оружие и характеристики', ({
  description, Type, Parent, WeaponType, life, magic, speed, attack, agility, luck
}) => {
  const player = new Type(4, 'Марко');

  expect(player).toBeInstanceOf(Parent);
  expect(player.weapon).toBeInstanceOf(WeaponType);
  expect(player).toMatchObject({
    position: 4,
    name: 'Марко',
    description,
    life,
    magic,
    speed,
    attack,
    agility,
    luck
  });
});

test('Коэффициент удачи учитывает личный бонус и может превышать единицу', () => {
  jest.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(0.95);
  const dwarf = new Dwarf(0, 'Бор');

  expect(dwarf.getLuck()).toBeCloseTo(0.2);
  expect(dwarf.getLuck()).toBeCloseTo(1.15);
});

test('Урон зависит от износа оружия, удачи и расстояния до цели', () => {
  const player = new Player(0, 'Марко');
  jest.spyOn(player, 'getLuck').mockReturnValue(0.5);
  player.weapon = new Staff();
  player.weapon.takeDamage(240);

  expect(player.getDamage(1)).toBe(7);
  expect(player.getDamage(2)).toBe(3.5);
  expect(player.getDamage(3)).toBe(0);
});

test.each([
  new Player(0, 'Марко'),
  ...createPlayers()
])('$description игнорирует нулевой и отрицательный урон', player => {
  player.life = 30;
  player.magic -= 5;
  const { life, magic } = player;
  jest.spyOn(player, 'getLuck').mockReturnValue(0.9);

  for (const damage of [0, -5]) {
    player.takeDamage(damage);
    expect(player.life).toBe(life);
    expect(player.magic).toBe(magic);
    if (player instanceof Dwarf) {
      expect(player.hitsTaken).toBe(0);
    }
  }
});

test('Смертельный удар оставляет ровно ноль здоровья', () => {
  const player = new Player(0, 'Марко');
  player.takeDamage(99);
  expect(player.life).toBe(1);
  expect(player.isDead()).toBe(false);

  player.takeDamage(10);
  expect(player.life).toBe(0);
  expect(player.isDead()).toBe(true);
});

test('Урон лучника растёт с расстоянием до предела дальности лука', () => {
  const archer = new Archer(0, 'Рада');
  jest.spyOn(archer, 'getLuck').mockReturnValue(0.5);

  expect(archer.getDamage(1)).toBeCloseTo(2.5);
  expect(archer.getDamage(3)).toBeCloseTo(7.5);
  expect(archer.getDamage(4)).toBe(0);
});

test('Воин защищается маной только ниже половины здоровья при удаче выше 0.8', () => {
  const warrior = new Warrior(0, 'Алексей');
  const luck = jest.spyOn(warrior, 'getLuck').mockReturnValue(0.9);
  warrior.life = 60;
  warrior.takeDamage(5);
  expect(warrior.life).toBe(55);

  luck.mockReturnValue(0.8);
  warrior.takeDamage(5);
  expect(warrior.life).toBe(50);
  expect(warrior.magic).toBe(20);

  luck.mockReturnValue(0.9);
  warrior.takeDamage(5);
  expect(warrior.life).toBe(50);
  expect(warrior.magic).toBe(15);
});

test('Если маны воина не хватает, остаток урона снимает здоровье', () => {
  const warrior = new Warrior(0, 'Алексей');
  jest.spyOn(warrior, 'getLuck').mockReturnValue(0.9);
  warrior.life = 50;
  warrior.takeDamage(25);
  expect(warrior.magic).toBe(0);
  expect(warrior.life).toBe(45);

  warrior.takeDamage(5);
  expect(warrior.life).toBe(40);
});

test('При 64 из 130 очков здоровья гном уже может защищаться маной', () => {
  const dwarf = new Dwarf(0, 'Бор');
  jest.spyOn(dwarf, 'getLuck').mockReturnValue(0.9);
  dwarf.life = 64;
  dwarf.takeDamage(4);

  expect(dwarf.life).toBe(64);
  expect(dwarf.magic).toBe(16);
});

test.each([
  [0.5, 2],
  [0.6, 1]
])('При удаче %s каждый шестой удар по гному снимает %s здоровья', (luck, damage) => {
  const dwarf = new Dwarf(0, 'Бор');
  jest.spyOn(dwarf, 'getLuck').mockReturnValue(luck);

  for (let i = 0; i < 2; i++) {
    const life = dwarf.life;
    for (let j = 0; j < 5; j++) {
      dwarf.takeDamage(2);
    }

    expect(dwarf.life).toBe(life - 10);
    dwarf.takeDamage(2);
    expect(dwarf.life).toBe(life - 10 - damage);
  }
});

test.each([
  [Mage, 50],
  [Demiurge, 60]
])('Магическая защита %p активна только выше половины маны', (Type, halfMagic) => {
  const mage = new Type(0, 'Луна');
  const life = mage.life;
  mage.magic = halfMagic + 12;

  mage.takeDamage(10);
  expect(mage.life).toBe(life - 5);
  expect(mage.magic).toBe(halfMagic);

  mage.takeDamage(10);
  expect(mage.life).toBe(life - 15);
  expect(mage.magic).toBe(halfMagic);
});

test('Демиург усиливает удар только при наличии маны и удаче выше 0.6', () => {
  const demiurge = new Demiurge(0, 'Луна');
  const luck = jest.spyOn(demiurge, 'getLuck').mockReturnValue(0.6);
  expect(demiurge.getDamage(2)).toBeCloseTo(4.8);

  luck.mockReturnValue(0.75);
  expect(demiurge.getDamage(2)).toBeCloseTo(9);

  demiurge.magic = 0;
  expect(demiurge.getDamage(2)).toBeCloseTo(6);
});
