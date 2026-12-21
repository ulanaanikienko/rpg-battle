import Mage from './Mage.js';
import StormStaff from '../weapons/StormStaff.js';

export default class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name, 80, 120);
    this.description = 'Демиург';
    this.attack = 6;
    this.luck = 12;
    this.weapon = new StormStaff();
  }

  getDamage(distance) {
    // Один бросок удачи определяет и базовый урон, и усиление.
    const luck = this.getLuck();
    const damage = super.getDamage(distance, luck);
    return this.magic > 0 && luck > 0.6 ? damage * 1.5 : damage;
  }
}
