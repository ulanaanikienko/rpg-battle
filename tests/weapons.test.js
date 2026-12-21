import {
  Weapon, Arm, Bow, Sword, Knife, Staff, LongBow, Axe, StormStaff
} from '../src/weapons/index.js';

test.each`
  name             | Type          | Parent    | attack | durability  | range
  ${'Рука'}        | ${Arm}        | ${Weapon} | ${1}   | ${Infinity} | ${1}
  ${'Лук'}         | ${Bow}        | ${Weapon} | ${10}  | ${200}      | ${3}
  ${'Меч'}         | ${Sword}      | ${Weapon} | ${25}  | ${500}      | ${1}
  ${'Нож'}         | ${Knife}      | ${Weapon} | ${5}   | ${300}      | ${1}
  ${'Посох'}       | ${Staff}      | ${Weapon} | ${8}   | ${300}      | ${2}
  ${'Длинный лук'} | ${LongBow}    | ${Bow}    | ${15}  | ${200}      | ${4}
  ${'Секира'}      | ${Axe}        | ${Sword}  | ${27}  | ${800}      | ${1}
  ${'Посох Бури'}  | ${StormStaff} | ${Staff}  | ${10}  | ${300}      | ${3}
`('$name — наследование и параметры', ({
  name, Type, Parent, attack, durability, range
}) => {
  const weapon = new Type();

  expect(weapon).toBeInstanceOf(Parent);
  expect(weapon).toMatchObject({
    name,
    attack,
    durability,
    initDurability: durability,
    range
  });
});

test('При 30% прочности оружие бьёт в полную силу, ниже порога — вполовину', () => {
  const weapon = new Weapon('Старый меч', 25, 10, 1);
  weapon.takeDamage(7);
  expect(weapon.durability).toBe(3);
  expect(weapon.getDamage()).toBe(25);

  weapon.takeDamage(1);
  expect(weapon.initDurability).toBe(10);
  expect(weapon.getDamage()).toBe(12.5);
  expect(weapon.isBroken()).toBe(false);
});

test.each([0, -5])('Урон %i не меняет прочность повреждённого меча', damage => {
  const sword = new Sword();
  sword.takeDamage(20);
  sword.takeDamage(damage);
  expect(sword.durability).toBe(480);
});

test('Сломанное оружие не наносит урон, прочность не опускается ниже нуля', () => {
  const bow = new Bow();
  bow.takeDamage(250);

  expect(bow.durability).toBe(0);
  expect(bow.isBroken()).toBe(true);
  expect(bow.getDamage()).toBe(0);
});

test('Рука не изнашивается', () => {
  const arm = new Arm();
  arm.takeDamage(1000);
  arm.takeDamage(Infinity);

  expect(arm.durability).toBe(Infinity);
  expect(arm.isBroken()).toBe(false);
  expect(arm.getDamage()).toBe(1);
});

test('Оружие с отрицательной прочностью не наносит урона', () => {
  const weapon = new Weapon('Обломок', 20, -1, 1);
  expect(weapon.getDamage()).toBe(0);
});
