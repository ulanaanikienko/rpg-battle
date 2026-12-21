import Player from './Player.js';
import Staff from '../weapons/Staff.js';

export default class Mage extends Player {
  constructor(position, name, life = 70, magic = 100) {
    super(position, name, life, magic);
    this.description = 'Маг';
    this.attack = 5;
    this.agility = 8;
    this.weapon = new Staff();
  }

  takeDamage(damage) {
    if (damage > 0 && this.magic > this.maxMagic / 2) {
      damage /= 2;
      this.magic -= 12;
    }

    super.takeDamage(damage);
  }
}
