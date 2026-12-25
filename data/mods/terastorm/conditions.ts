export const Conditions: import('../../../sim/dex-conditions').ModdedConditionDataTable = {
	cinderwake: {
		name: 'Cinder Wake',
		duration: 3,
		onSideStart(side) {
			this.add('-sidestart', side, 'Cinder Wake');
		},
		onSwitchIn(pokemon) {
			if (!pokemon.hasType('Fire')) {
				this.damage(pokemon.maxhp / 8, pokemon);
			}
		},
		onSideEnd(side) {
			this.add('-sideend', side, 'Cinder Wake');
		},
	},
	swarmslipstream: {
		name: 'Swarm Slipstream',
		onSwap(target) {
			if (!target.fainted) {
				this.add('-activate', target, 'item: Bug Tera Shard');
				this.boost({spe: 1}, target);
				target.side.removeSlotCondition(target, 'swarmslipstream');
			}
		},
	},
	squallrelay: {
		name: 'Squall Relay',
		onSwap(target) {
			if (!target.fainted && this.effectState.echoType) {
				target.addVolatile('squallboost');
				if (target.volatiles['squallboost']) {
					target.volatiles['squallboost'].echoType = this.effectState.echoType;
				}
				this.add('-activate', target, 'item: Squall Core');
				target.side.removeSlotCondition(target, 'squallrelay');
			}
		},
	},
	squallboost: {
		name: 'Squall Boost',
		duration: 2,
		onModifySpe() {
			return this.chainModify([4710, 4096]);
		},
		onBasePowerPriority: 15,
		onBasePower(basePower, attacker, defender, move) {
			if (move.type === this.effectState.echoType) {
				attacker.removeVolatile('squallboost');
				return this.chainModify([5120, 4096]);
			}
		},
	},
	relayheal: {
		name: 'Relay Heal',
		onSwap(target) {
			if (!target.fainted && target.hp < target.maxhp) {
				this.heal(target.baseMaxhp / 4, target, target, this.dex.items.get('relayprism'));
				target.side.removeSlotCondition(target, 'relayheal');
			}
		},
	},
	hurricanedelay: {
		name: 'Hurricane Delay',
		onStart() {
			this.effectState.staggerPool = 0;
			this.effectState.dueDamage = 0;
		},
		onCriticalHit: false,
		onModifySecondaries(secondaries) {
			return secondaries.filter(effect => !!(effect.self || effect.dustproof));
		},
		onResidualOrder: 10,
		onResidual(pokemon) {
			if (this.effectState.dueDamage > 0) {
				const dmg = this.effectState.dueDamage;
				this.effectState.dueDamage = 0;
				this.damage(dmg, pokemon, pokemon, this.dex.items.get('hurricanecore'));
			}
			if (this.effectState.staggerPool > 0) {
				this.effectState.dueDamage = this.effectState.staggerPool;
				this.effectState.staggerPool = 0;
			}
			if (!this.effectState.dueDamage && !this.effectState.staggerPool) {
				pokemon.removeVolatile('hurricanedelay');
			}
		},
		onSwitchOut(pokemon) {
			const pending = (this.effectState.dueDamage || 0) + (this.effectState.staggerPool || 0);
			if (pending > 0 && pokemon.hp) {
				this.damage(Math.max(1, Math.floor(pending / 2)), pokemon, pokemon, this.dex.items.get('hurricanecore'));
			}
		},
	},
	soultether: {
		name: 'Soul Tether',
		duration: 3,
		onDamagingHit(damage, target, source) {
			if (source && source !== target && source.hp && damage > 0) {
				this.damage(Math.max(1, Math.floor(damage / 4)), source, target, this.dex.items.get('ghostterashard'));
			}
		},
	},
	mirageward: {
		name: 'Mirage Ward',
		onTryHitPriority: 1,
		onTryHit(target, source, move) {
			if (target !== source && move.category === 'Status') {
				target.removeVolatile('mirageward');
				this.add('-activate', target, 'item: Fairy Tera Shard');
				this.add('-immune', target, '[from] item: Fairy Tera Shard');
				return null;
			}
		},
		onSourceModifyDamage(damage, source, target) {
			if (source && source !== target) {
				target.removeVolatile('mirageward');
				this.add('-activate', target, 'item: Fairy Tera Shard');
				return this.chainModify([2458, 4096]);
			}
		},
	},
	crystalcarapace: {
		name: 'Crystal Carapace',
		onStart() {
			this.effectState.layers = 2;
			this.effectState.shatteredThisHit = false;
		},
		onSourceModifyDamage(damage, source, target) {
			if (source && source !== target && this.effectState.layers > 0) {
				this.effectState.layers--;
				this.effectState.shatteredThisHit = true;
				this.add('-activate', target, 'item: Rock Tera Shard');
				return this.chainModify([2662, 4096]);
			}
		},
		onDamagingHit(damage, target, source) {
			if (this.effectState.shatteredThisHit) {
				this.effectState.shatteredThisHit = false;
				if (source && source !== target && source.hp) {
					this.damage(source.baseMaxhp / 8, source, target, this.dex.items.get('rockterashard'));
				}
				if (this.effectState.layers <= 0) {
					target.removeVolatile('crystalcarapace');
				}
			}
		},
	},
};
