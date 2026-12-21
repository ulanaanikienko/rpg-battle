import Warrior from './Warrior.js';
import Axe from '../weapons/Axe.js';

export default class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name, 130);
    this.description = 'Гном';
    this.attack = 15;
    this.luck = 20;
    this.weapon = new Axe();
    this.hitsTaken = 0;
  }

  takeDamage(damage) {
    if (damage <= 0) {
      return;
    }

    this.hitsTaken++;
    if (this.hitsTaken % 6 === 0 && this.getLuck() > 0.5) {
      damage /= 2;
    }

    super.takeDamage(damage);
  }
}
