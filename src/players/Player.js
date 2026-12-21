import Arm from '../weapons/Arm.js';
import Knife from '../weapons/Knife.js';

export default class Player {
  constructor(position, name, life = 100, magic = 20) {
    this.position = position;
    this.name = name;
    this.life = life;
    this.maxLife = life;
    this.magic = magic;
    this.maxMagic = magic;

    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;
    this.description = 'Игрок';
    this.weapon = new Arm();
  }

  getLuck() {
    return (Math.random() * 100 + this.luck) / 100;
  }

  getDamage(distance, luck = this.getLuck()) {
    if (distance > this.weapon.range) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * luck / (distance || 1);
  }

  takeDamage(damage) {
    if (damage > 0) {
      this.life = Math.max(0, this.life - damage);
    }
  }

  isDead() {
    return this.life === 0;
  }

  moveLeft(distance) {
    this.position -= Math.min(Math.abs(distance), this.speed);
  }

  moveRight(distance) {
    this.position += Math.min(Math.abs(distance), this.speed);
  }

  move(distance) {
    if (distance < 0) {
      this.moveLeft(-distance);
    } else {
      this.moveRight(distance);
    }
  }

  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }

  takeAttack(damage) {
    if (damage <= 0) {
      return null;
    }

    if (this.isAttackBlocked()) {
      this.weapon.takeDamage(damage);
      this.checkWeapon();
      return 'block';
    }

    if (this.dodged()) {
      return 'dodge';
    }

    this.takeDamage(damage);
    return 'hit';
  }

  checkWeapon() {
    if (this.weapon.isBroken()) {
      this.weapon = this.weapon instanceof Knife ? new Arm() : new Knife();
    }
  }

  tryAttack(enemy) {
    const distance = Math.abs(this.position - enemy.position);
    if (distance > this.weapon.range) {
      return 'move';
    }

    this.weapon.takeDamage(10 * this.getLuck());

    // На одной клетке урон удваивается, но защита проверяется только один раз.
    const damage = this.getDamage(distance || 1);
    if (distance === 0) {
      enemy.moveRight(1);
    }

    const result = enemy.takeAttack(distance === 0 ? damage * 2 : damage);
    this.checkWeapon();
    return result;
  }

  chooseEnemy(players) {
    let target = null;
    for (const player of players) {
      if (player === this || player.isDead()) {
        continue;
      }

      if (!target || player.life < target.life) {
        target = player;
      }
    }

    return target;
  }

  moveToEnemy(enemy) {
    this.move(enemy.position - this.position);
  }

  describeTurn(enemy, result, damage, magicSpent, pushed) {
    const effects = {
      move: 'сближение',
      block: 'блок оружием',
      dodge: 'уклонение',
      hit: damage > 0 ? '−' + damage.toFixed(1) + ' здоровья' : 'защита маной'
    };

    const details = [effects[result]];
    if (magicSpent > 0) {
      details.push('−' + magicSpent.toFixed(1) + ' маны');
    }

    if (pushed) {
      details.push('отбрасывание');
    }

    if (enemy.isDead()) {
      details.push('цель выбыла');
    }

    return this.name + ' → ' + enemy.name + ' · ' + details.join(' · ');
  }

  turn(players) {
    const enemy = this.chooseEnemy(players);
    if (!enemy || this.isDead()) {
      return null;
    }

    const { life, magic, position } = enemy;
    this.moveToEnemy(enemy);
    const result = this.tryAttack(enemy);

    const damage = life - enemy.life;
    const magicSpent = magic - enemy.magic;
    const pushed = enemy.position !== position;
    return {
      player: this,
      enemy,
      result,
      damage,
      magicSpent,
      pushed,
      message: this.describeTurn(enemy, result, damage, magicSpent, pushed)
    };
  }
}
