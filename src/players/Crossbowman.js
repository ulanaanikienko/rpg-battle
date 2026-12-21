import Archer from './Archer.js';
import LongBow from '../weapons/LongBow.js';

export default class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name, 85);
    this.description = 'Арбалетчик';
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.weapon = new LongBow();
  }
}
