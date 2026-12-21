import Sword from './Sword.js';

export default class Axe extends Sword {
  constructor() {
    super(800);
    this.name = 'Секира';
    this.attack = 27;
  }
}
