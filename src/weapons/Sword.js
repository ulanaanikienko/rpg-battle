import Weapon from './Weapon.js';

export default class Sword extends Weapon {
  constructor(durability = 500) {
    super('Меч', 25, durability, 1);
  }
}
