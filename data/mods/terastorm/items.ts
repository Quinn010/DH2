export const TERA_SHARD_TYPES: Readonly<{[itemid: string]: string}> = {
	bugterashard: 'Bug',
	darkterashard: 'Dark',
	dragonterashard: 'Dragon',
	electricterashard: 'Electric',
	fairyterashard: 'Fairy',
	fightingterashard: 'Fighting',
	fireterashard: 'Fire',
	flyingterashard: 'Flying',
	ghostterashard: 'Ghost',
	grassterashard: 'Grass',
	groundterashard: 'Ground',
	iceterashard: 'Ice',
	normalterashard: 'Normal',
	poisonterashard: 'Poison',
	psychicterashard: 'Psychic',
	rockterashard: 'Rock',
	steelterashard: 'Steel',
	waterterashard: 'Water',
};

export const STORM_CORE_IDS: ReadonlySet<string> = new Set([
	'typhooncore',
	'supercellcore',
	'squallcore',
	'tornadocore',
	'cyclonecore',
	'hurricanecore',
]);

export const Items: import('../../../sim/dex-items').ModdedItemDataTable = {
	// =========================================================================
	// Group A: 18 Distinct Tera Shards (unremovable, unlock Terastallize)
	// Only Ice (Snow) and Grass (Grassy Terrain) use weather/terrain.
	// =========================================================================
	bugterashard: {
		name: "Bug Tera Shard",
		spritenum: 53,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Bug Tera Shard');
			this.boost({spe: 1}, pokemon, pokemon, this.effect);
		},
		onAfterMoveSecondarySelf(pokemon, target, move) {
			if (pokemon.terastallized === 'Bug' && move.selfSwitch && pokemon.switchFlag && pokemon.hp) {
				pokemon.side.addSlotCondition(pokemon, 'swarmslipstream', pokemon, this.effect);
			}
		},
		num: -1001,
		gen: 9,
		shortDesc: "Enables Bug Tera: +1 Spe on Tera; pivoting passes +1 Spe to ally.",
		desc: "Allows the holder to Terastallize into Bug-type. On Terastallization, raises Speed by 1 stage. While Tera Bug, pivoting out via a move grants the incoming ally +1 Speed. Cannot be removed.",
	},
	darkterashard: {
		name: "Dark Tera Shard",
		spritenum: 89,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Dark Tera Shard');
			for (const foe of pokemon.adjacentFoes()) {
				const stolen: SparseBoostsTable = {};
				const drop: SparseBoostsTable = {};
				let k: BoostID;
				for (k in foe.boosts) {
					if (foe.boosts[k] > 0) {
						stolen[k] = 1;
						drop[k] = -1;
					}
				}
				if (Object.keys(stolen).length) {
					this.boost(drop, foe, pokemon, this.effect);
					this.boost(stolen, pokemon, pokemon, this.effect);
				}
			}
		},
		onBasePowerPriority: 15,
		onBasePower(basePower, user, target) {
			if (user.terastallized === 'Dark' && !target.item) {
				return this.chainModify([4915, 4096]);
			}
		},
		num: -1002,
		gen: 9,
		shortDesc: "Enables Dark Tera: steals +1 of foe's boosts; 1.2x vs itemless.",
		desc: "Allows the holder to Terastallize into Dark-type. On Terastallization, steals up to 1 stage from each positive stat boost on adjacent foes. While Tera Dark, attacks deal 1.2x power to itemless targets. Cannot be removed.",
	},
	dragonterashard: {
		name: "Dragon Tera Shard",
		spritenum: 107,
		ignoreKlutz: true,
		onTakeItem: false,
		onStart() {
			this.effectState.lastType = '';
			this.effectState.combo = 0;
		},
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Dragon Tera Shard');
			this.heal(pokemon.baseMaxhp / 5, pokemon, pokemon, this.effect);
			this.effectState.lastType = '';
			this.effectState.combo = 0;
		},
		onBeforeMove(pokemon, target, move) {
			if (pokemon.terastallized !== 'Dragon' || move.category === 'Status') return;
			if (this.effectState.lastType && this.effectState.lastType !== move.type) {
				this.effectState.combo = Math.min((this.effectState.combo || 0) + 1, 3);
			} else if (this.effectState.lastType === move.type) {
				this.effectState.combo = 0;
			}
			this.effectState.lastType = move.type;
		},
		onBasePowerPriority: 15,
		onBasePower(basePower, user, target, move) {
			if (user.terastallized !== 'Dragon' || move.category === 'Status') return;
			const combo = this.effectState.combo || 0;
			const mods = [4096, 4710, 5325, 5939];
			return this.chainModify([mods[Math.min(combo, 3)], 4096]);
		},
		num: -1003,
		gen: 9,
		shortDesc: "Enables Dragon Tera: heals 20%; +15%/+30%/+45% varied-type combo.",
		desc: "Allows the holder to Terastallize into Dragon-type. On Terastallization, restores 1/5 max HP. While Tera Dragon, attacking with a different type from your previous attack stacks +15% power (up to +45%); repeating a type resets the combo. Cannot be removed.",
	},
	electricterashard: {
		name: "Electric Tera Shard",
		spritenum: 120,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Electric Tera Shard');
			this.effectState.charges = 1;
		},
		onModifyMovePriority: -5,
		onModifyMove(move, pokemon) {
			if (pokemon.terastallized === 'Electric' && move.category !== 'Status' && (this.effectState.charges || 0) >= 3) {
				move.ignoreImmunity = true;
			}
		},
		onBasePowerPriority: 15,
		onBasePower(basePower, user, target, move) {
			if (user.terastallized === 'Electric' && move.category !== 'Status' && (this.effectState.charges || 0) >= 3) {
				return this.chainModify([5530, 4096]);
			}
		},
		onAfterMoveSecondarySelf(pokemon, target, move) {
			if (pokemon.terastallized !== 'Electric' || move.category === 'Status') return;
			if ((this.effectState.charges || 0) >= 3) {
				this.effectState.charges = 0;
				this.add('-activate', pokemon, 'item: Electric Tera Shard');
			} else {
				this.effectState.charges = (this.effectState.charges || 0) + 1;
			}
		},
		num: -1004,
		gen: 9,
		shortDesc: "Enables Electric Tera: every 3rd charge = 1.35x & ignores immunity.",
		desc: "Allows the holder to Terastallize into Electric-type. Gains 1 charge on Terastallization and after each attack. At 3 charges, the next attack has 1.35x power and ignores type immunities, then resets charges to 0. Cannot be removed.",
	},
	fairyterashard: {
		name: "Fairy Tera Shard",
		spritenum: 611,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Fairy Tera Shard');
			if (pokemon.status) {
				pokemon.cureStatus();
			}
			pokemon.addVolatile('mirageward');
		},
		onFoeAfterBoost(boost, target, source, effect) {
			const holder = this.effectState.target;
			if (!holder || holder.terastallized !== 'Fairy' || effect?.id === 'fairyterashard') return;
			let k: BoostID;
			for (k in boost) {
				if (boost[k]! > 0) {
					this.boost({spd: 1}, holder, holder, this.effect);
					return;
				}
			}
		},
		num: -1005,
		gen: 9,
		shortDesc: "Enables Fairy Tera: cures status + 1-hit ward; foe boost = +1 SpD.",
		desc: "Allows the holder to Terastallize into Fairy-type. On Terastallization, cures its status condition and gains Mirage Ward (blocks 1 Status move or reduces 1 attack by 40%). While Tera Fairy, whenever a foe boosts a stat, raises Sp. Def by 1. Cannot be removed.",
	},
	fightingterashard: {
		name: "Fighting Tera Shard",
		spritenum: 139,
		ignoreKlutz: true,
		onTakeItem: false,
		onStart() {
			this.effectState.momentum = 0;
		},
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Fighting Tera Shard');
			this.effectState.momentum = 0;
			for (const side of pokemon.side.foeSidesWithConditions()) {
				side.removeSideCondition('reflect');
				side.removeSideCondition('lightscreen');
				side.removeSideCondition('auroraveil');
			}
		},
		onModifyMovePriority: -5,
		onModifyMove(move, pokemon) {
			if (pokemon.terastallized !== 'Fighting') return;
			if (!move.ignoreImmunity) move.ignoreImmunity = {};
			if (move.ignoreImmunity !== true) {
				move.ignoreImmunity['Fighting'] = true;
				move.ignoreImmunity['Normal'] = true;
			}
		},
		onBasePowerPriority: 15,
		onBasePower(basePower, user, target, move) {
			if (user.terastallized !== 'Fighting' || move.category === 'Status') return;
			const mods = [4096, 4505, 4915, 5325];
			return this.chainModify([mods[Math.min(this.effectState.momentum || 0, 3)], 4096]);
		},
		onAfterMoveSecondarySelf(pokemon, target, move) {
			if (pokemon.terastallized === 'Fighting' && move.category !== 'Status') {
				this.effectState.momentum = Math.min((this.effectState.momentum || 0) + 1, 3);
			}
		},
		num: -1006,
		gen: 9,
		shortDesc: "Enables Fighting Tera: breaks screens; hits Ghost; ramps +10%/hit.",
		desc: "Allows the holder to Terastallize into Fighting-type. On Terastallization, removes foe's screens. While Tera Fighting, Normal and Fighting moves hit Ghost-types, and consecutive attacks gain +10% power (up to +30%). Cannot be removed.",
	},
	fireterashard: {
		name: "Fire Tera Shard",
		spritenum: 141,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Fire Tera Shard');
			for (const side of pokemon.side.foeSidesWithConditions()) {
				side.addSideCondition('cinderwake', pokemon, this.effect);
			}
		},
		onModifyDamage(damage, user, target, move) {
			if (user.terastallized === 'Fire' && move.type === 'Fire' && target.hp > target.maxhp * 0.75) {
				return this.chainModify([4915, 4096]);
			}
		},
		num: -1007,
		gen: 9,
		shortDesc: "Enables Fire Tera: 3-turn Cinder Wake; 1.2x Fire vs >75% HP.",
		desc: "Allows the holder to Terastallize into Fire-type. On Terastallization, sets Cinder Wake on the foe's side for 3 turns (non-Fire switch-ins lose 1/8 max HP). While Tera Fire, Fire attacks have 1.2x power vs targets above 75% HP. Cannot be removed.",
	},
	flyingterashard: {
		name: "Flying Tera Shard",
		spritenum: 149,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Flying Tera Shard');
			pokemon.side.addSideCondition('tailwind', pokemon, this.effect);
			if (pokemon.side.sideConditions['tailwind']) {
				pokemon.side.sideConditions['tailwind'].duration = 3;
			}
		},
		onDamage(damage, target, source, effect) {
			if (target.terastallized === 'Flying' && (effect.id === 'stealthrock' || effect.id === 'spikes')) {
				return false;
			}
		},
		onSetStatus(status, target, source, effect) {
			if (target.terastallized === 'Flying' && effect?.id === 'toxicspikes') {
				return false;
			}
		},
		onTryBoost(boost, target, source, effect) {
			if (target.terastallized === 'Flying' && effect?.id === 'stickyweb' && boost.spe && boost.spe < 0) {
				delete boost.spe;
			}
		},
		num: -1008,
		gen: 9,
		shortDesc: "Enables Flying Tera: 3-turn Tailwind; immune to entry hazards.",
		desc: "Allows the holder to Terastallize into Flying-type. On Terastallization, starts Tailwind for 3 turns. While Tera Flying, ignores Stealth Rock, Spikes, Toxic Spikes, and Sticky Web. Cannot be removed.",
	},
	ghostterashard: {
		name: "Ghost Tera Shard",
		spritenum: 161,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Ghost Tera Shard');
			pokemon.removeVolatile('leechseed');
			pokemon.removeVolatile('partiallytrapped');
			pokemon.removeVolatile('trapped');
			pokemon.addVolatile('soultether');
		},
		onDamagingHit(damage, target, source, move) {
			if (target.terastallized === 'Ghost' && this.checkMoveMakesContact(move, source, target)) {
				source.deductPP(move.id, 2);
			}
		},
		num: -1009,
		gen: 9,
		shortDesc: "Enables Ghost Tera: 3-turn 25% damage echo; contact -2 PP.",
		desc: "Allows the holder to Terastallize into Ghost-type. On Terastallization, breaks traps/Leech Seed and gains Soul Tether for 3 turns (echoes 25% of damage taken back to the attacker). While Tera Ghost, contact moves lose 2 extra PP. Cannot be removed.",
	},
	grassterashard: {
		name: "Grass Tera Shard",
		spritenum: 172,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Grass Tera Shard');
			this.field.setTerrain('grassyterrain', pokemon, this.effect);
		},
		onTryHealPriority: 1,
		onTryHeal(damage, target, source, effect) {
			if (target.terastallized !== 'Grass') return;
			if (typeof damage === 'number' && target.hp + damage > target.maxhp) {
				this.effectState.bloomReady = true;
			}
			const heals = ['drain', 'leechseed', 'ingrain', 'aquaring', 'strengthsap', 'grassyterrain'];
			if (heals.includes(effect.id)) {
				return this.chainModify([5324, 4096]);
			}
		},
		onResidualOrder: 20,
		onResidual(pokemon) {
			if (pokemon.terastallized === 'Grass' && this.field.isTerrain('grassyterrain') &&
				pokemon.hp === pokemon.maxhp && !this.effectState.bloomReady) {
				this.effectState.bloomReady = true;
				this.add('-activate', pokemon, 'item: Grass Tera Shard');
			}
		},
		onBasePowerPriority: 15,
		onBasePower(basePower, user, target, move) {
			if (user.terastallized === 'Grass' && move.category !== 'Status' && this.effectState.bloomReady) {
				this.effectState.bloomReady = false;
				return this.chainModify([5120, 4096]);
			}
		},
		num: -1010,
		gen: 9,
		shortDesc: "Enables Grass Tera: Grassy Terrain; overheal = 1.25x next hit.",
		desc: "Allows the holder to Terastallize into Grass-type. On Terastallization, summons Grassy Terrain. While Tera Grass, recovers 1.3x HP from draining/terrain healing, and overhealing (or full HP in Grassy Terrain) empowers its next attack by 1.25x. Cannot be removed.",
	},
	groundterashard: {
		name: "Ground Tera Shard",
		spritenum: 182,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Ground Tera Shard');
			const hazards = ['stealthrock', 'stickyweb', 'gmaxsteelsurge', 'spikes', 'toxicspikes'];
			let clearedLayers = 0;
			for (const h of hazards) {
				const cond = pokemon.side.sideConditions[h];
				if (cond) {
					clearedLayers += cond.layers || 1;
					pokemon.side.removeSideCondition(h);
					this.add('-sideend', pokemon.side, this.dex.conditions.get(h).name, '[from] item: Ground Tera Shard', '[of] ' + pokemon);
				}
			}
			this.effectState.quakeCharge = Math.min(clearedLayers, 3);
		},
		onBasePowerPriority: 15,
		onBasePower(basePower, user, target, move) {
			if (user.terastallized === 'Ground' && move.type === 'Ground' && (this.effectState.quakeCharge || 0) > 0) {
				const charge = this.effectState.quakeCharge;
				this.effectState.quakeCharge = 0;
				const mods = [4096, 4710, 5325, 5939];
				return this.chainModify([mods[charge], 4096]);
			}
		},
		onDragOutPriority: 1,
		onDragOut(pokemon) {
			if (pokemon.terastallized === 'Ground') {
				this.add('-activate', pokemon, 'item: Ground Tera Shard');
				return null;
			}
		},
		num: -1011,
		gen: 9,
		shortDesc: "Enables Ground Tera: clears hazards -> +15%/layer Ground hit; rooted.",
		desc: "Allows the holder to Terastallize into Ground-type. On Terastallization, clears own entry hazards and powers up its next Ground move by +15% per layer removed (up to +45%). While Tera Ground, cannot be forced to switch out. Cannot be removed.",
	},
	iceterashard: {
		name: "Ice Tera Shard",
		spritenum: 218,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Ice Tera Shard');
			this.field.setWeather('snow', pokemon, this.effect);
			for (const foe of pokemon.adjacentFoes()) {
				if (foe.addVolatile('embargo', pokemon, this.effect) && foe.volatiles['embargo']) {
					foe.volatiles['embargo'].duration = 3;
				}
			}
		},
		onDamage(damage, target, source, effect) {
			if (target.terastallized === 'Ice' && effect.id === 'stealthrock') {
				return false;
			}
		},
		num: -1012,
		gen: 9,
		shortDesc: "Enables Ice Tera: sets Snow + 3-turn Embargo; ignores Stealth Rock.",
		desc: "Allows the holder to Terastallize into Ice-type. On Terastallization, summons Snow and freezes adjacent foes' held items (Embargo) for 3 turns. While Tera Ice, ignores Stealth Rock damage. Cannot be removed.",
	},
	normalterashard: {
		name: "Normal Tera Shard",
		spritenum: 307,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Normal Tera Shard');
			this.add('-clearallboost');
			for (const p of this.getAllActive()) {
				p.clearBoosts();
			}
			this.field.clearWeather();
			this.field.clearTerrain();
			this.heal(pokemon.baseMaxhp / 5, pokemon, pokemon, this.effect);
		},
		onSourceModifyDamage(damage, source, target, move) {
			if (target.terastallized === 'Normal' && source && !source.hasType(move.type)) {
				return this.chainModify([3277, 4096]);
			}
		},
		num: -1013,
		gen: 9,
		shortDesc: "Enables Normal Tera: full field reset + heal 20%; 0.8x non-STAB taken.",
		desc: "Allows the holder to Terastallize into Normal-type. On Terastallization, resets all stat stages, clears weather and terrain, and heals 1/5 max HP. While Tera Normal, takes 0.8x damage from non-STAB attacks. Cannot be removed.",
	},
	poisonterashard: {
		name: "Poison Tera Shard",
		spritenum: 344,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Poison Tera Shard');
			let debuffed = false;
			for (const foe of pokemon.adjacentFoes()) {
				if (foe.status) {
					this.boost({def: -1, spd: -1}, foe, pokemon, this.effect);
					debuffed = true;
				}
			}
			if (!debuffed) {
				for (const side of pokemon.side.foeSidesWithConditions()) {
					side.addSideCondition('toxicspikes', pokemon, this.effect);
				}
			}
		},
		onModifyMovePriority: -5,
		onModifyMove(move, pokemon) {
			if (pokemon.terastallized !== 'Poison') return;
			if (!move.ignoreImmunity) move.ignoreImmunity = {};
			if (move.ignoreImmunity !== true) {
				move.ignoreImmunity['Poison'] = true;
			}
		},
		onBasePowerPriority: 15,
		onBasePower(basePower, user, target) {
			if (user.terastallized === 'Poison' && target.status) {
				return this.chainModify([5120, 4096]);
			}
		},
		num: -1014,
		gen: 9,
		shortDesc: "Enables Poison Tera: -1 Def/SpD statused foe (else TSpikes); 1.25x.",
		desc: "Allows the holder to Terastallize into Poison-type. On Terastallization, lowers Def/SpD of statused foes by 1 (or sets Toxic Spikes if none). While Tera Poison, Poison moves hit Steel-types and attacks deal 1.25x vs statused targets. Cannot be removed.",
	},
	psychicterashard: {
		name: "Psychic Tera Shard",
		spritenum: 369,
		ignoreKlutz: true,
		onTakeItem: false,
		onStart() {
			this.effectState.snapUsed = false;
		},
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Psychic Tera Shard');
			this.effectState.snapUsed = false;
			if (this.field.pseudoWeather['trickroom']) {
				this.field.removePseudoWeather('trickroom');
			} else {
				this.field.addPseudoWeather('trickroom', pokemon, this.effect);
				if (this.field.pseudoWeather['trickroom']) {
					this.field.pseudoWeather['trickroom'].duration = 2;
				}
			}
		},
		onModifyPriority(priority, pokemon, target, move) {
			if (pokemon.terastallized === 'Psychic' && move.category === 'Status' && !this.effectState.snapUsed) {
				return priority + 1;
			}
		},
		onBeforeMove(pokemon, target, move) {
			if (pokemon.terastallized === 'Psychic' && move.category === 'Status' && !this.effectState.snapUsed) {
				this.effectState.snapUsed = true;
			}
		},
		num: -1015,
		gen: 9,
		shortDesc: "Enables Psychic Tera: toggles 2-turn TR; 1st Status/in +1 priority.",
		desc: "Allows the holder to Terastallize into Psychic-type. On Terastallization, toggles Trick Room (2 turns if newly set). While Tera Psychic, its first Status move each switch-in has +1 priority. Cannot be removed.",
	},
	rockterashard: {
		name: "Rock Tera Shard",
		spritenum: 415,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Rock Tera Shard');
			pokemon.addVolatile('crystalcarapace');
		},
		onModifyMove(move, pokemon) {
			if (pokemon.terastallized === 'Rock' && move.type === 'Rock') {
				move.accuracy = true;
			}
		},
		num: -1016,
		gen: 9,
		shortDesc: "Enables Rock Tera: 2-layer armor (0.65x + 1/8 chip); Rock never misses.",
		desc: "Allows the holder to Terastallize into Rock-type. On Terastallization, gains 2 Crystal Carapace layers (each cuts an incoming hit by 35% and deals 1/8 max HP shard chip to the attacker). While Tera Rock, Rock moves cannot miss. Cannot be removed.",
	},
	steelterashard: {
		name: "Steel Tera Shard",
		spritenum: 473,
		ignoreKlutz: true,
		onTakeItem: false,
		onCriticalHit(pokemon) {
			if (pokemon.terastallized === 'Steel') return false;
		},
		onBasePowerPriority: 15,
		onBasePower(basePower, user) {
			if (user.terastallized !== 'Steel') return;
			const tiers = Math.min(4, Math.floor((1 - user.hp / user.maxhp) / 0.2));
			if (tiers > 0) {
				const mods = [4096, 4505, 4915, 5325, 5734];
				return this.chainModify([mods[tiers], 4096]);
			}
		},
		onSourceModifyDamage(damage, source, target) {
			if (target.terastallized !== 'Steel') return;
			const tiers = Math.min(4, Math.floor((1 - target.hp / target.maxhp) / 0.2));
			if (tiers > 0) {
				const mods = [4096, 3686, 3277, 2867, 2458];
				return this.chainModify([mods[tiers], 4096]);
			}
		},
		num: -1017,
		gen: 9,
		shortDesc: "Enables Steel Tera: crit immune; missing HP scales dmg & bulk +/-10-40%.",
		desc: "Allows the holder to Terastallize into Steel-type. While Tera Steel, blocks critical hits and gains +10% attack power / -10% damage taken for every 20% HP missing (up to +/-40%). Cannot be removed.",
	},
	waterterashard: {
		name: "Water Tera Shard",
		spritenum: 528,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Water Tera Shard');
			for (const side of pokemon.side.foeSidesWithConditions()) {
				side.removeSideCondition('tailwind');
			}
			for (const foe of pokemon.adjacentFoes()) {
				this.boost({spe: -1}, foe, pokemon, this.effect);
			}
		},
		onSwitchOut(pokemon) {
			if (pokemon.terastallized === 'Water' && pokemon.hp) {
				pokemon.heal(pokemon.baseMaxhp / 5);
			}
		},
		num: -1018,
		gen: 9,
		shortDesc: "Enables Water Tera: clears Tailwind, -1 foe Spe; 20% switch-out heal.",
		desc: "Allows the holder to Terastallize into Water-type. On Terastallization, removes foe's Tailwind and lowers adjacent foes' Speed by 1. While Tera Water, heals 1/5 max HP on switching out. Cannot be removed.",
	},

	// =========================================================================
	// Group B: 6 Original 1-Per-Team Storm Cores (enforced by Storm Core Clause)
	// =========================================================================
	typhooncore: {
		name: "Typhoon Core",
		spritenum: 390,
		ignoreKlutz: true,
		onTakeItem: false,
		onModifyMove(move) {
			if (move.category !== 'Status' && move.flags['protect']) {
				delete move.flags['protect'];
			}
		},
		onModifyDamage(damage, source, target, move) {
			if (!move || move.category === 'Status') return;
			const boosted = source.side.pokemon.some(p => p.terastallized);
			const protectVolatiles = ['protect', 'spikyshield', 'banefulbunker', 'kingsshield', 'obstruct', 'silktrap', 'burningbulwark'];
			const brokeProtect = protectVolatiles.some(v => !!target.volatiles[v]);
			if (brokeProtect) {
				this.add('-activate', source, 'item: Typhoon Core');
				return this.chainModify(boosted ? [2560, 4096] : [2253, 4096]);
			}
			return this.chainModify(boosted ? [5120, 4096] : [4505, 4096]);
		},
		num: -1021,
		gen: 9,
		shortDesc: "Limit 1/team. Breaks Protect at 50% dmg; 1.1x dmg (1.25x post-Tera).",
		desc: "Limit 1 Storm Core per team. Holder's attacks crash through Protect (and variants) for 50% damage, and deal 1.1x damage (increasing to 1.25x once an ally has Terastallized). Cannot be removed.",
	},
	supercellcore: {
		name: "Supercell Core",
		spritenum: 745,
		ignoreKlutz: true,
		onTakeItem: false,
		onStart(pokemon) {
			if (!this.effectState.teraCharged && pokemon.side.pokemon.some(p => p.terastallized)) {
				this.effectState.teraCharged = true;
				this.effectState.charged = true;
				this.add('-activate', pokemon, 'item: Supercell Core');
			}
		},
		onModifyMove(move) {
			if (move.category !== 'Status' && this.effectState.charged) {
				move.ignoreAbility = true;
			}
		},
		onBasePowerPriority: 15,
		onBasePower(basePower, user, target, move) {
			if (move.category !== 'Status' && this.effectState.charged) {
				return this.chainModify([5325, 4096]);
			}
		},
		onAfterMoveSecondarySelf(pokemon, target, move) {
			if (move.category === 'Status') {
				if (!this.effectState.charged) {
					this.effectState.charged = true;
					this.add('-activate', pokemon, 'item: Supercell Core');
				}
			} else if (this.effectState.charged) {
				this.effectState.charged = false;
			}
		},
		num: -1022,
		gen: 9,
		shortDesc: "Limit 1/team. Status move (or ally Tera) charges next hit: 1.3x + Mold Breaker.",
		desc: "Limit 1 Storm Core per team. Using a Status move (or switching in once after an ally Terastallizes) charges the Supercell; holder's next attack has 1.3x power and ignores target Abilities. Cannot be removed.",
	},
	squallcore: {
		name: "Squall Core",
		spritenum: 742,
		ignoreKlutz: true,
		onTakeItem: false,
		onStart() {
			this.effectState.gustTurn = true;
			this.effectState.lastAttackType = '';
		},
		onModifySpe() {
			if (this.effectState.gustTurn) {
				return this.chainModify([5120, 4096]);
			}
		},
		onResidualOrder: 28,
		onResidual() {
			this.effectState.gustTurn = false;
		},
		onAfterMoveSecondarySelf(pokemon, target, move) {
			if (move.category !== 'Status' && move.type) {
				this.effectState.lastAttackType = move.type;
			}
		},
		onSwitchOut(pokemon) {
			if (pokemon.hp && this.effectState.lastAttackType) {
				pokemon.side.addSlotCondition(pokemon, 'squallrelay', pokemon, this.effect);
				const slotCond = pokemon.side.slotConditions[pokemon.position]['squallrelay'];
				if (slotCond) slotCond.echoType = this.effectState.lastAttackType;
			}
		},
		num: -1023,
		gen: 9,
		shortDesc: "Limit 1/team. 1.25x Spe turn 1; switch-out gives ally 1.15x Spe & 1.25x type hit.",
		desc: "Limit 1 Storm Core per team. Holder gets a 1.25x Speed gust on its entry turn. Switching out after attacking passes a 1-turn squall to the next ally (+15% Speed and 1.25x power on its next attack of that move's type). Cannot be removed.",
	},
	tornadocore: {
		name: "Tornado Core",
		spritenum: 741,
		ignoreKlutz: true,
		onTakeItem: false,
		onStart() {
			this.effectState.flipped = false;
		},
		onChangeBoost(boost, target, source, effect) {
			if (this.effectState.flipped || effect?.id === 'zpower' || effect?.id === 'stickyweb') return;
			let hasDrop = false;
			let k: BoostID;
			for (k in boost) {
				if (boost[k]! < 0) {
					hasDrop = true;
					break;
				}
			}
			if (hasDrop) {
				this.effectState.flipped = true;
				this.add('-activate', target, 'item: Tornado Core');
				let i: BoostID;
				for (i in boost) {
					boost[i]! *= -1;
				}
			}
		},
		onDamage(damage, target, source, effect) {
			if (effect.id === 'spikes') {
				return false;
			}
		},
		onSetStatus(status, target, source, effect) {
			if (effect?.id === 'toxicspikes') {
				return false;
			}
		},
		onTryBoost(boost, target, source, effect) {
			if (effect?.id === 'stickyweb' && boost.spe && boost.spe < 0) {
				delete boost.spe;
			}
		},
		onBasePowerPriority: 15,
		onBasePower(basePower, user, target, move) {
			if (move.flags['wind']) {
				return this.chainModify([4915, 4096]);
			}
		},
		num: -1024,
		gen: 9,
		shortDesc: "Limit 1/team. Flips 1st drop/in; 1.2x Wind moves; ignores ground hazards.",
		desc: "Limit 1 Storm Core per team. Once per switch-in, inverts a stat change with drops. Lifts holder above Spikes, Toxic Spikes, and Sticky Web, and boosts Wind moves by 1.2x. Cannot be removed.",
	},
	cyclonecore: {
		name: "Cyclone Core",
		spritenum: 41,
		ignoreKlutz: true,
		onTakeItem: false,
		onStart() {
			this.effectState.absorbedType = '';
		},
		onSourceModifyDamage(damage, source, target, move) {
			if (source && source !== target && target.getMoveHitData(move).typeMod < 0) {
				return this.chainModify([3277, 4096]);
			}
		},
		onDamagingHit(damage, target, source, move) {
			if (source !== target && target.getMoveHitData(move).typeMod < 0 && move.type) {
				this.effectState.absorbedType = move.type;
				this.add('-activate', target, 'item: Cyclone Core');
			}
		},
		onBasePowerPriority: 15,
		onBasePower(basePower, user, target, move) {
			if (move.category !== 'Status' && this.effectState.absorbedType) {
				const abs = this.effectState.absorbedType;
				this.effectState.absorbedType = '';
				return this.chainModify(move.type === abs ? [6144, 4096] : [5325, 4096]);
			}
		},
		num: -1025,
		gen: 9,
		shortDesc: "Limit 1/team. Resisted hits 0.8x & absorbed -> 1.5x same / 1.3x other hit.",
		desc: "Limit 1 Storm Core per team. Draws in resisted attacks for 0.8x damage and stores their type. Holder's next attack whips that energy back at 1.5x power if matching that type, or 1.3x otherwise. Cannot be removed.",
	},
	hurricanecore: {
		name: "Hurricane Core",
		spritenum: 743,
		ignoreKlutz: true,
		onTakeItem: false,
		onSourceModifyDamage(damage, source, target) {
			if (source && source !== target && damage > 0) {
				const delayed = Math.floor(damage * 0.35);
				if (delayed > 0) {
					if (!target.volatiles['hurricanedelay']) target.addVolatile('hurricanedelay');
					target.volatiles['hurricanedelay'].staggerPool =
						(target.volatiles['hurricanedelay'].staggerPool || 0) + delayed;
					return damage - delayed;
				}
			}
		},
		num: -1026,
		gen: 9,
		shortDesc: "Limit 1/team. Delays 35% dmg to next turn; blocks crits/secondaries in Eye.",
		desc: "Limit 1 Storm Core per team. Staggers 35% of each direct hit until the end of the next turn (half pending on switch-out). While carrying staggered damage (in the Eye), holder is immune to critical hits and secondary effects. Cannot be removed.",
	},

	// =========================================================================
	// Group C: 11 Zero-Overlap Custom Removable Items
	// =========================================================================
	surgecapacitor: {
		name: "Surge Capacitor",
		spritenum: 60,
		fling: {basePower: 40},
		boosts: {
			spa: 1,
			spe: 1,
		},
		num: -1031,
		gen: 9,
		shortDesc: "When any active Pokemon Terastallizes: +1 SpA, +1 Spe. Single use.",
		desc: "Single use. Automatically consumed when any active Pokemon Terastallizes, raising the holder's Sp. Atk and Speed by 1 stage.",
	},
	shattercharm: {
		name: "Shatter Charm",
		spritenum: 748,
		fling: {basePower: 30},
		onModifyDamage(damage, source, target) {
			if (target.terastallized && source.useItem()) {
				return this.chainModify([5734, 4096]);
			}
		},
		num: -1032,
		gen: 9,
		shortDesc: "1.4x damage vs a Terastallized target. Single use.",
		desc: "Single use. Consumed to boost the holder's attack by 1.4x damage when hitting a Terastallized target.",
	},
	voltspurs: {
		name: "Volt Spurs",
		spritenum: 715,
		fling: {basePower: 50},
		onBasePowerPriority: 15,
		onBasePower(basePower, user, target, move) {
			if (move.selfSwitch) {
				return this.chainModify([5120, 4096]);
			}
		},
		onAfterMoveSecondarySelf(pokemon, target, move) {
			if (move.selfSwitch && pokemon.switchFlag && pokemon.hp) {
				this.heal(pokemon.baseMaxhp / 8, pokemon);
			}
		},
		num: -1033,
		gen: 9,
		shortDesc: "1.25x pivot move power; heals 1/8 max HP when pivoting out.",
		desc: "Holder's pivoting moves (e.g. U-turn, Volt Switch) have 1.25x power. When pivoting out via a move, restores 1/8 of max HP.",
	},
	frostmantle: {
		name: "Frost Mantle",
		spritenum: 606,
		fling: {basePower: 50},
		onSourceModifyDamage(damage, source, target, move) {
			if (move.priority > 0) {
				return this.chainModify([2458, 4096]);
			}
		},
		onDamagingHit(damage, target, source, move) {
			if (this.checkMoveMakesContact(move, source, target)) {
				this.boost({spe: -1}, source, target, null, true);
			}
		},
		num: -1034,
		gen: 9,
		shortDesc: "0.6x priority damage taken; contact lowers attacker's Spe by 1.",
		desc: "Holder takes 0.6x damage from priority moves. Attackers making contact with the holder have their Speed lowered by 1 stage.",
	},
	aegisprism: {
		name: "Aegis Prism",
		spritenum: 252,
		fling: {basePower: 60},
		onSourceModifyDamage(damage, source, target) {
			if (target.hp - damage <= target.maxhp / 2 && target.useItem()) {
				return this.chainModify([2662, 4096]);
			}
		},
		num: -1035,
		gen: 9,
		shortDesc: "0.65x damage on a hit dropping HP to/below 50%. Single use.",
		desc: "Single use. Reduces damage taken by 35% (0.65x) from a hit that would reduce the holder to 50% HP or lower.",
	},
	chromalens: {
		name: "Chroma Lens",
		spritenum: 539,
		fling: {basePower: 30},
		onModifyDamage(damage, source, target, move) {
			if (!move || move.category === 'Status') return;
			return this.chainModify(source.hasType(move.type) ? [3481, 4096] : [5120, 4096]);
		},
		num: -1036,
		gen: 9,
		shortDesc: "Non-STAB attacks deal 1.25x damage; STAB attacks deal 0.85x.",
		desc: "Boosts the holder's non-STAB coverage moves by 1.25x damage, while reducing its STAB moves to 0.85x damage.",
	},
	overclockcoil: {
		name: "Overclock Coil",
		spritenum: 273,
		fling: {basePower: 50},
		onStart() {
			this.effectState.firstStrikeUsed = false;
		},
		onModifyDamage(damage, source, target, move) {
			if (!move || move.category === 'Status') return;
			return this.chainModify(this.effectState.firstStrikeUsed ? [3481, 4096] : [5530, 4096]);
		},
		onAfterMoveSecondarySelf(pokemon, target, move) {
			if (move.category !== 'Status') {
				this.effectState.firstStrikeUsed = true;
			}
		},
		num: -1037,
		gen: 9,
		shortDesc: "1st attack per switch-in deals 1.35x; subsequent attacks 0.85x.",
		desc: "The holder's first damaging move after each switch-in deals 1.35x damage. Every subsequent attack until switching out deals 0.85x damage.",
	},
	nullcrystal: {
		name: "Null Crystal",
		spritenum: 750,
		fling: {basePower: 30},
		onTryHitPriority: 1,
		onTryHit(target, source, move) {
			if (target === source || move.hasBounced || !move.flags['reflectable']) return;
			if (target.useItem()) {
				const newMove = this.dex.getActiveMove(move.id);
				newMove.hasBounced = true;
				newMove.pranksterBoosted = false;
				this.actions.useMove(newMove, target, source);
				return null;
			}
		},
		num: -1038,
		gen: 9,
		shortDesc: "Bounces 1 reflectable Status move back at the user. Single use.",
		desc: "Single use. Reflects one opposing reflectable Status move back at its user (one-time Magic Bounce).",
	},
	riftdial: {
		name: "Rift Dial",
		spritenum: 714,
		fling: {basePower: 40},
		onAfterMoveSecondary(target, source, move) {
			if (source && source !== target && target.hp && target.hp <= target.maxhp * 0.35 &&
				move && move.category !== 'Status' && this.canSwitch(target.side)) {
				if (target.useItem()) {
					target.switchFlag = true;
				}
			}
		},
		num: -1039,
		gen: 9,
		shortDesc: "When hit to 35% HP or less, immediately pivots out. Single use.",
		desc: "Single use. When an opposing attack leaves the holder at 35% max HP or lower (and alive), consumes itself to trigger an immediate switch-out.",
	},
	relayprism: {
		name: "Relay Prism",
		spritenum: 749,
		fling: {basePower: 30},
		onSwitchOut(pokemon) {
			if (pokemon.hp && !pokemon.forceSwitchFlag && pokemon.useItem()) {
				pokemon.side.addSlotCondition(pokemon, 'relayheal', pokemon, this.effect);
			}
		},
		num: -1040,
		gen: 9,
		shortDesc: "Switching out heals the next injured ally by 25%. Single use.",
		desc: "Single use. When voluntarily switching out, consumes itself to restore 1/4 max HP to the next injured Pokemon entering that slot.",
	},
	siphonvial: {
		name: "Siphon Vial",
		spritenum: 2,
		fling: {basePower: 30},
		onFoeTryHeal(damage, target, source, effect) {
			const holder = this.effectState.target;
			if (!holder || !holder.hp || holder === target || typeof damage !== 'number' ||
				damage <= 0 || effect?.id === 'siphonvial') return;
			const steal = Math.max(1, Math.floor(damage / 2));
			this.heal(steal, holder, holder, this.effect);
		},
		num: -1041,
		gen: 9,
		shortDesc: "When an active foe heals HP, holder also recovers half as much.",
		desc: "Whenever an opposing active Pokemon restores HP, the holder restores half of that healing amount as well.",
	},
};
