export default class Weapon {
  constructor(name, attack, durability, range) {
    this.name = name;
    this.attack = attack;
    this.durability = durability;
    this.initDurability = durability;
    this.range = range;
  }

  takeDamage(damage) {
    if (damage > 0 && this.durability !== Infinity) {
      this.durability = Math.max(0, this.durability - damage);
    }
  }

  getDamage() {
    if (this.isBroken()) {
      return 0;
    }

    return this.durability >= this.initDurability * 0.3 ? this.attack : this.attack / 2;
  }

  isBroken() {
    return this.durability <= 0;
  }
}
