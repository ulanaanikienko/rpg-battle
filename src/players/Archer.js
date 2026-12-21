import Player from './Player.js';
import Bow from '../weapons/Bow.js';

export default class Archer extends Player {
  constructor(position, name, life = 80) {
    super(position, name, life, 35);
    this.description = 'Лучник';
    this.attack = 5;
    this.agility = 10;
    this.weapon = new Bow();
  }

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }

    const power = (this.attack + this.weapon.getDamage()) * this.getLuck();
    return power * distance / this.weapon.range;
  }
}
