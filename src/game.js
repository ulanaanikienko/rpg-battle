import {
  Warrior, Archer, Mage, Dwarf, Crossbowman, Demiurge
} from './players/index.js';

export function createPlayers() {
  return [
    new Warrior(0, 'Ратмир'),
    new Archer(3, 'Ива'),
    new Mage(6, 'Велес'),
    new Dwarf(9, 'Бран'),
    new Crossbowman(12, 'Лада'),
    new Demiurge(15, 'Орион')
  ];
}

export class Battle {
  constructor(players) {
    this.players = [...players];
    this.round = 0;
    this.queue = [];
    this.misses = 0;
  }

  get survivors() {
    return this.players.filter(player => !player.isDead());
  }

  get winner() {
    const alive = this.survivors;
    return alive.length === 1 ? alive[0] : null;
  }

  get isDraw() {
    // При фиксированной удаче бойцы могут бесконечно блокировать удары.
    return this.misses >= 100 * Math.max(this.players.length, 1);
  }

  playNextTurn() {
    const alive = this.survivors;
    if (alive.length < 2 || this.isDraw) {
      return null;
    }

    this.queue = this.queue.filter(player => !player.isDead());
    if (this.queue.length === 0) {
      this.round++;
      this.queue = [...alive];
    }

    const player = this.queue.shift();
    const turn = player.turn(alive);
    const missed = turn.result === 'block' || turn.result === 'dodge';
    this.misses = missed ? this.misses + 1 : 0;
    return turn;
  }
}

export function play(players, log = console.log) {
  const battle = new Battle(players);
  let turn = battle.playNextTurn();

  while (turn) {
    log(`Раунд ${battle.round} · ${turn.message}`);
    turn = battle.playNextTurn();
  }

  const winner = battle.winner;
  if (battle.isDraw) {
    log('Ничья после серии блоков и уклонений');
    return null;
  }

  log(winner ? `Победитель — ${winner.name} (${winner.description})` : 'Нет живых бойцов');
  return winner;
}
