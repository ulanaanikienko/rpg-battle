import Player from './Player.js';
import Sword from '../weapons/Sword.js';

export default class Warrior extends Player {
  constructor(position, name, life = 120) {
    super(position, name, life);
    this.description = 'Воин';
    this.speed = 2;
    this.weapon = new Sword();
  }

  takeDamage(damage) {
    if (damage > 0 && this.life < this.maxLife / 2 && this.magic > 0 && this.getLuck() > 0.8) {
      const absorbed = Math.min(damage, this.magic);
      this.magic -= absorbed;
      damage -= absorbed;
    }

    super.takeDamage(damage);
  }
}
