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
	'tempestcore',
	'bastioncore',
	'galecore',
	'vortexcore',
	'eclipsecore',
	'prismcore',
]);

export const Items: import('../../../sim/dex-items').ModdedItemDataTable = {
	// =========================================================================
	// Group A: 18 Type-Specific Tera Shards (unremovable, unlock Terastallize)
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
		onBasePowerPriority: 15,
		onBasePower(basePower, user, target, move) {
			if (user.terastallized === 'Bug' && (move.type === 'Bug' || move.selfSwitch)) {
				return this.chainModify([4915, 4096]);
			}
		},
		num: -1001,
		gen: 9,
		shortDesc: "Enables Bug Tera: +1 Spe on Tera; 1.2x Bug and pivot moves.",
		desc: "Allows the holder to Terastallize into Bug-type. On Terastallization, raises Speed by 1 stage. While Tera Bug, Bug-type and pivoting moves have 1.2x power. Cannot be removed.",
	},
	darkterashard: {
		name: "Dark Tera Shard",
		spritenum: 89,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Dark Tera Shard');
			for (const foe of pokemon.adjacentFoes()) {
				let cleared = false;
				let k: BoostID;
				for (k in foe.boosts) {
					if (foe.boosts[k] > 0) {
						foe.boosts[k] = 0;
						cleared = true;
					}
				}
				if (cleared) {
					this.add('-clearpositiveboost', foe, pokemon, 'item: Dark Tera Shard');
				}
			}
		},
		onBasePowerPriority: 15,
		onBasePower(basePower, user, target, move) {
			if (user.terastallized === 'Dark' && move.type === 'Dark') {
				return this.chainModify([4505, 4096]);
			}
		},
		num: -1002,
		gen: 9,
		shortDesc: "Enables Dark Tera: clears foe's positive boosts; 1.1x Dark moves.",
		desc: "Allows the holder to Terastallize into Dark-type. On Terastallization, clears all positive stat changes from adjacent foes. While Tera Dark, Dark-type moves have 1.1x power. Cannot be removed.",
	},
	dragonterashard: {
		name: "Dragon Tera Shard",
		spritenum: 107,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Dragon Tera Shard');
			this.heal(pokemon.baseMaxhp / 4, pokemon, pokemon, this.effect);
		},
		onTryBoost(boost, target, source, effect) {
			if (target.terastallized !== 'Dragon') return;
			if (source && target === source) return;
			let showMsg = false;
			let i: BoostID;
			for (i in boost) {
				if (boost[i]! < 0) {
					delete boost[i];
					showMsg = true;
				}
			}
			if (showMsg && !(effect as ActiveMove).secondaries && effect.id !== 'octolock') {
				this.add('-fail', target, 'unboost', '[from] item: Dragon Tera Shard', '[of] ' + target);
			}
		},
		num: -1003,
		gen: 9,
		shortDesc: "Enables Dragon Tera: heals 25% HP; blocks foe stat drops.",
		desc: "Allows the holder to Terastallize into Dragon-type. On Terastallization, restores 1/4 of max HP. While Tera Dragon, prevents other Pokemon from lowering its stat stages. Cannot be removed.",
	},
	electricterashard: {
		name: "Electric Tera Shard",
		spritenum: 120,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Electric Tera Shard');
			this.field.setTerrain('electricterrain', pokemon, this.effect);
		},
		onResidualOrder: 5,
		onResidualSubOrder: 4,
		onResidual(pokemon) {
			if (pokemon.terastallized === 'Electric' && this.field.isTerrain('electricterrain')) {
				this.heal(pokemon.baseMaxhp / 16);
			}
		},
		num: -1004,
		gen: 9,
		shortDesc: "Enables Electric Tera: sets Electric Terrain; heals 1/16 in it.",
		desc: "Allows the holder to Terastallize into Electric-type. On Terastallization, summons Electric Terrain. While Tera Electric and Electric Terrain is active, heals 1/16 max HP each turn. Cannot be removed.",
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
		},
		onSetStatus(status, target, source, effect) {
			if (target.terastallized !== 'Fairy') return;
			if ((effect as Move)?.status) {
				this.add('-immune', target, '[from] item: Fairy Tera Shard');
			}
			return false;
		},
		num: -1005,
		gen: 9,
		shortDesc: "Enables Fairy Tera: cures status on Tera; blocks status moves.",
		desc: "Allows the holder to Terastallize into Fairy-type. On Terastallization, cures its non-volatile status condition. While Tera Fairy, it cannot be afflicted with non-volatile status conditions. Cannot be removed.",
	},
	fightingterashard: {
		name: "Fighting Tera Shard",
		spritenum: 139,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Fighting Tera Shard');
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
		num: -1006,
		gen: 9,
		shortDesc: "Enables Fighting Tera: breaks screens; hits Ghost with Fight/Normal.",
		desc: "Allows the holder to Terastallize into Fighting-type. On Terastallization, removes Reflect, Light Screen, and Aurora Veil from the foe's side. While Tera Fighting, its Normal and Fighting moves can hit Ghost-types. Cannot be removed.",
	},
	fireterashard: {
		name: "Fire Tera Shard",
		spritenum: 141,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Fire Tera Shard');
			this.field.setWeather('sunnyday', pokemon, this.effect);
		},
		onDamage(damage, target, source, effect) {
			if (target.terastallized === 'Fire' && (effect.id === 'stealthrock' || effect.id === 'spikes')) {
				return false;
			}
		},
		num: -1007,
		gen: 9,
		shortDesc: "Enables Fire Tera: sets Sun; ignores Stealth Rock and Spikes.",
		desc: "Allows the holder to Terastallize into Fire-type. On Terastallization, summons Harsh Sunlight. While Tera Fire, it is immune to Stealth Rock and Spikes damage. Cannot be removed.",
	},
	flyingterashard: {
		name: "Flying Tera Shard",
		spritenum: 149,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Flying Tera Shard');
			pokemon.side.addSideCondition('tailwind', pokemon, this.effect);
		},
		onDamage(damage, target, source, effect) {
			if (target.terastallized === 'Flying' && effect.id === 'stealthrock') {
				return false;
			}
		},
		num: -1008,
		gen: 9,
		shortDesc: "Enables Flying Tera: sets Tailwind; ignores Stealth Rock.",
		desc: "Allows the holder to Terastallize into Flying-type. On Terastallization, starts Tailwind on its side. While Tera Flying, it is immune to Stealth Rock damage. Cannot be removed.",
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
			for (const foe of pokemon.adjacentFoes()) {
				if (foe.lastMove) {
					const pp = foe.deductPP(foe.lastMove.id, 4);
					if (pp) {
						this.add('-activate', foe, 'move: Spite', foe.lastMove.name, pp);
					}
				}
			}
		},
		onDamagingHitOrder: 2,
		onDamagingHit(damage, target, source, move) {
			if (target.terastallized === 'Ghost' && this.checkMoveMakesContact(move, source, target)) {
				this.damage(source.baseMaxhp / 8, source, target);
			}
		},
		num: -1009,
		gen: 9,
		shortDesc: "Enables Ghost Tera: frees trap + Spites foe; 1/8 contact chip.",
		desc: "Allows the holder to Terastallize into Ghost-type. On Terastallization, removes Leech Seed and trapping effects, and deducts 4 PP from adjacent foes' last move. While Tera Ghost, contact attackers lose 1/8 max HP. Cannot be removed.",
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
			const heals = ['drain', 'leechseed', 'ingrain', 'aquaring', 'strengthsap', 'grassyterrain'];
			if (target.terastallized === 'Grass' && heals.includes(effect.id)) {
				return this.chainModify([5324, 4096]);
			}
		},
		num: -1010,
		gen: 9,
		shortDesc: "Enables Grass Tera: sets Grassy Terrain; 1.3x draining/terrain heal.",
		desc: "Allows the holder to Terastallize into Grass-type. On Terastallization, summons Grassy Terrain. While Tera Grass, recovers 1.3x HP from draining moves, Leech Seed, Ingrain, Aqua Ring, Strength Sap, and Grassy Terrain. Cannot be removed.",
	},
	groundterashard: {
		name: "Ground Tera Shard",
		spritenum: 182,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Ground Tera Shard');
			const hazards = ['spikes', 'toxicspikes', 'stealthrock', 'stickyweb', 'gmaxsteelsurge'];
			for (const h of hazards) {
				if (pokemon.side.removeSideCondition(h)) {
					this.add('-sideend', pokemon.side, this.dex.conditions.get(h).name, '[from] item: Ground Tera Shard', '[of] ' + pokemon);
				}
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
		shortDesc: "Enables Ground Tera: clears own hazards; cannot be phased out.",
		desc: "Allows the holder to Terastallize into Ground-type. On Terastallization, removes entry hazards from its side. While Tera Ground, it cannot be forced to switch out. Cannot be removed.",
	},
	iceterashard: {
		name: "Ice Tera Shard",
		spritenum: 218,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Ice Tera Shard');
			this.field.setWeather('snow', pokemon, this.effect);
		},
		onSourceModifyDamage(damage, source, target, move) {
			if (target.terastallized === 'Ice' && target.getMoveHitData(move).typeMod > 0) {
				return this.chainModify(0.75);
			}
		},
		onDamage(damage, target, source, effect) {
			if (target.terastallized === 'Ice' && effect.id === 'stealthrock') {
				return false;
			}
		},
		num: -1012,
		gen: 9,
		shortDesc: "Enables Ice Tera: sets Snow; 0.75x SE damage; ignores SR.",
		desc: "Allows the holder to Terastallize into Ice-type. On Terastallization, summons Snow. While Tera Ice, takes 0.75x damage from super-effective attacks and ignores Stealth Rock damage. Cannot be removed.",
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
			this.heal(pokemon.baseMaxhp / 4, pokemon, pokemon, this.effect);
		},
		onModifySecondaries(secondaries, target) {
			if (target?.terastallized !== 'Normal') return;
			return secondaries.filter(effect => !!(effect.self || effect.dustproof));
		},
		num: -1013,
		gen: 9,
		shortDesc: "Enables Normal Tera: Haze + heal 25%; blocks secondary effects.",
		desc: "Allows the holder to Terastallize into Normal-type. On Terastallization, resets all active stat stages and heals 1/4 max HP. While Tera Normal, ignores opposing secondary effects of attacks. Cannot be removed.",
	},
	poisonterashard: {
		name: "Poison Tera Shard",
		spritenum: 344,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Poison Tera Shard');
			for (const side of pokemon.side.foeSidesWithConditions()) {
				side.addSideCondition('toxicspikes', pokemon, this.effect);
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
		onResidualOrder: 5,
		onResidualSubOrder: 4,
		onResidual(pokemon) {
			if (pokemon.terastallized === 'Poison') {
				this.heal(pokemon.baseMaxhp / 16);
			}
		},
		num: -1014,
		gen: 9,
		shortDesc: "Enables Poison Tera: sets Toxic Spikes; Corrosion; heals 1/16.",
		desc: "Allows the holder to Terastallize into Poison-type. On Terastallization, sets Toxic Spikes on the foe's side. While Tera Poison, its Poison moves hit Steel-types and it heals 1/16 max HP each turn. Cannot be removed.",
	},
	psychicterashard: {
		name: "Psychic Tera Shard",
		spritenum: 369,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Psychic Tera Shard');
			this.field.setTerrain('psychicterrain', pokemon, this.effect);
		},
		onSourceModifyAccuracyPriority: -2,
		onSourceModifyAccuracy(accuracy, target, source) {
			if (typeof accuracy === 'number' && source?.terastallized === 'Psychic') {
				return this.chainModify([4915, 4096]);
			}
		},
		num: -1015,
		gen: 9,
		shortDesc: "Enables Psychic Tera: sets Psychic Terrain; 1.2x accuracy.",
		desc: "Allows the holder to Terastallize into Psychic-type. On Terastallization, summons Psychic Terrain. While Tera Psychic, its moves have 1.2x accuracy. Cannot be removed.",
	},
	rockterashard: {
		name: "Rock Tera Shard",
		spritenum: 415,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Rock Tera Shard');
			this.field.setWeather('sandstorm', pokemon, this.effect);
			for (const side of pokemon.side.foeSidesWithConditions()) {
				side.addSideCondition('stealthrock', pokemon, this.effect);
			}
		},
		onModifyMove(move, pokemon) {
			if (pokemon.terastallized === 'Rock' && move.type === 'Rock') {
				move.accuracy = true;
			}
		},
		num: -1016,
		gen: 9,
		shortDesc: "Enables Rock Tera: sets Sand + SR; Rock moves never miss.",
		desc: "Allows the holder to Terastallize into Rock-type. On Terastallization, summons Sandstorm and sets Stealth Rock on the foe's side. While Tera Rock, its Rock-type moves cannot miss. Cannot be removed.",
	},
	steelterashard: {
		name: "Steel Tera Shard",
		spritenum: 473,
		ignoreKlutz: true,
		onTakeItem: false,
		onCriticalHit(pokemon) {
			if (pokemon.terastallized === 'Steel') return false;
		},
		onSourceModifyDamage(damage, source, target, move) {
			if (target.terastallized === 'Steel' && move.flags['contact']) {
				return this.chainModify([3686, 4096]);
			}
		},
		num: -1017,
		gen: 9,
		shortDesc: "Enables Steel Tera: blocks crits; 0.9x contact damage taken.",
		desc: "Allows the holder to Terastallize into Steel-type. While Tera Steel, it cannot be struck by critical hits and takes 0.9x damage from contact moves. Cannot be removed.",
	},
	waterterashard: {
		name: "Water Tera Shard",
		spritenum: 528,
		ignoreKlutz: true,
		onTakeItem: false,
		onAfterTerastallization(pokemon) {
			this.add('-activate', pokemon, 'item: Water Tera Shard');
			this.field.setWeather('raindance', pokemon, this.effect);
		},
		onResidualOrder: 5,
		onResidualSubOrder: 4,
		onResidual(pokemon) {
			if (pokemon.terastallized === 'Water' && ['raindance', 'primordialsea'].includes(pokemon.effectiveWeather())) {
				this.heal(pokemon.baseMaxhp / 16);
			}
		},
		num: -1018,
		gen: 9,
		shortDesc: "Enables Water Tera: sets Rain; heals 1/16 each turn in Rain.",
		desc: "Allows the holder to Terastallize into Water-type. On Terastallization, summons Rain. While Tera Water and Rain is active, heals 1/16 max HP each turn. Cannot be removed.",
	},

	// =========================================================================
	// Group B: 6 Flagship 1-Per-Team Storm Cores (enforced by Storm Core Clause)
	// =========================================================================
	tempestcore: {
		name: "Tempest Core",
		spritenum: 390,
		ignoreKlutz: true,
		onTakeItem: false,
		onModifyDamage(damage, source) {
			const boosted = source.side.pokemon.some(p => p.terastallized);
			return this.chainModify(boosted ? [5325, 4096] : [4915, 4096]);
		},
		num: -1021,
		gen: 9,
		shortDesc: "Limit 1/team. 1.2x damage (1.3x after an ally Terastallizes).",
		desc: "Limit 1 Storm Core per team. Holder's attacks deal 1.2x damage, increasing to 1.3x once an ally has Terastallized. No recoil. Cannot be removed.",
	},
	bastioncore: {
		name: "Bastion Core",
		spritenum: 41,
		ignoreKlutz: true,
		onTakeItem: false,
		onSourceModifyDamage(damage, source, target, move) {
			if (target.getMoveHitData(move).typeMod > 0) {
				return this.chainModify([3481, 4096]);
			}
		},
		onResidualOrder: 5,
		onResidualSubOrder: 4,
		onResidual(pokemon) {
			this.heal(pokemon.baseMaxhp / 16);
		},
		num: -1022,
		gen: 9,
		shortDesc: "Limit 1/team. 0.85x SE damage taken; heals 1/16 max HP/turn.",
		desc: "Limit 1 Storm Core per team. Holder takes 0.85x damage from super-effective attacks and restores 1/16 of its max HP at the end of each turn. Cannot be removed.",
	},
	galecore: {
		name: "Gale Core",
		spritenum: 742,
		ignoreKlutz: true,
		onTakeItem: false,
		onModifySpe() {
			return this.chainModify([4710, 4096]);
		},
		onDamage(damage, target, source, effect) {
			if (effect.id === 'stealthrock' || effect.id === 'spikes') {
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
		num: -1023,
		gen: 9,
		shortDesc: "Limit 1/team. 1.15x Speed; immune to entry hazards.",
		desc: "Limit 1 Storm Core per team. Holder's Speed is 1.15x and it is immune to Stealth Rock, Spikes, Toxic Spikes, and Sticky Web. Cannot be removed.",
	},
	vortexcore: {
		name: "Vortex Core",
		spritenum: 741,
		ignoreKlutz: true,
		onTakeItem: false,
		onWeatherChange(target) {
			if (this.field.weather && this.field.weatherState.source === target &&
				this.field.weatherState.duration && this.field.weatherState.duration < 8) {
				this.field.weatherState.duration = 8;
			}
		},
		onTerrainChange(target) {
			if (this.field.terrain && this.field.terrainState.source === target &&
				this.field.terrainState.duration && this.field.terrainState.duration < 8) {
				this.field.terrainState.duration = 8;
			}
		},
		onBasePowerPriority: 15,
		onBasePower() {
			if (this.field.weather || this.field.terrain) {
				return this.chainModify([4710, 4096]);
			}
		},
		onResidualOrder: 5,
		onResidualSubOrder: 4,
		onResidual(pokemon) {
			if (this.field.weather || this.field.terrain) {
				this.heal(pokemon.baseMaxhp / 12);
			}
		},
		num: -1024,
		gen: 9,
		shortDesc: "Limit 1/team. Weather/Terrain last 8 turns; 1.15x power & 1/12 heal.",
		desc: "Limit 1 Storm Core per team. Weather and Terrain set by the holder last 8 turns. While any weather or terrain is active, holder's attacks have 1.15x power and it heals 1/12 max HP each turn. Cannot be removed.",
	},
	eclipsecore: {
		name: "Eclipse Core",
		spritenum: 743,
		ignoreKlutz: true,
		onTakeItem: false,
		onAnyModifyBoost(boosts, pokemon) {
			const holder = this.effectState.target;
			if (holder && holder !== pokemon && holder === this.activePokemon && pokemon === this.activeTarget) {
				boosts['def'] = 0;
				boosts['spd'] = 0;
				boosts['evasion'] = 0;
			}
		},
		onModifyMove(move) {
			move.infiltrates = true;
		},
		onTryBoost(boost, target, source, effect) {
			if (source && target === source) return;
			let showMsg = false;
			let i: BoostID;
			for (i in boost) {
				if (boost[i]! < 0) {
					delete boost[i];
					showMsg = true;
				}
			}
			if (showMsg && !(effect as ActiveMove).secondaries && effect.id !== 'octolock') {
				this.add('-fail', target, 'unboost', '[from] item: Eclipse Core', '[of] ' + target);
			}
		},
		onModifySecondaries(secondaries) {
			return secondaries.filter(effect => !!(effect.self || effect.dustproof));
		},
		num: -1025,
		gen: 9,
		shortDesc: "Limit 1/team. Ignores foe def/screens/Sub; blocks drops/secondaries.",
		desc: "Limit 1 Storm Core per team. Holder's attacks ignore the target's Def/SpD/Eva boosts, screens, and Substitute. Blocks opposing stat drops and secondary effects. Cannot be removed.",
	},
	prismcore: {
		name: "Prism Core",
		spritenum: 745,
		ignoreKlutz: true,
		onTakeItem: false,
		onStart(pokemon) {
			if (!this.effectState.prismTriggered && pokemon.side.pokemon.some(p => p.terastallized)) {
				this.effectState.prismTriggered = true;
				const bestStat = pokemon.getBestStat(true, true);
				this.add('-activate', pokemon, 'item: Prism Core');
				this.boost({[bestStat]: 1}, pokemon, pokemon, this.effect);
			}
		},
		onModifyDamage(damage, source, target, move) {
			if (move && target.getMoveHitData(move).typeMod > 0) {
				return this.chainModify([4710, 4096]);
			}
		},
		num: -1026,
		gen: 9,
		shortDesc: "Limit 1/team. +1 best stat after ally Tera (once); 1.15x SE hits.",
		desc: "Limit 1 Storm Core per team. Once per battle, on switch-in after an ally has Terastallized, raises holder's highest stat by 1 stage. Super-effective attacks deal 1.15x damage. Cannot be removed.",
	},

	// =========================================================================
	// Group C: Re-enabled Past Type Gems & Buffed Standard Items
	// =========================================================================
	buggem: {inherit: true, isNonstandard: null, gen: 9},
	darkgem: {inherit: true, isNonstandard: null, gen: 9},
	dragongem: {inherit: true, isNonstandard: null, gen: 9},
	electricgem: {inherit: true, isNonstandard: null, gen: 9},
	fairygem: {inherit: true, isNonstandard: null, gen: 9},
	fightinggem: {inherit: true, isNonstandard: null, gen: 9},
	firegem: {inherit: true, isNonstandard: null, gen: 9},
	flyinggem: {inherit: true, isNonstandard: null, gen: 9},
	ghostgem: {inherit: true, isNonstandard: null, gen: 9},
	grassgem: {inherit: true, isNonstandard: null, gen: 9},
	groundgem: {inherit: true, isNonstandard: null, gen: 9},
	icegem: {inherit: true, isNonstandard: null, gen: 9},
	poisongem: {inherit: true, isNonstandard: null, gen: 9},
	psychicgem: {inherit: true, isNonstandard: null, gen: 9},
	rockgem: {inherit: true, isNonstandard: null, gen: 9},
	steelgem: {inherit: true, isNonstandard: null, gen: 9},
	watergem: {inherit: true, isNonstandard: null, gen: 9},

	shellbell: {
		inherit: true,
		onAfterMoveSecondarySelf(pokemon, target, move) {
			if (move.totalDamage && !pokemon.forceSwitchFlag) {
				this.heal(move.totalDamage / 4, pokemon);
			}
		},
		shortDesc: "After an attack, holder gains 1/4 of the damage it dealt.",
		desc: "After an attack, holder gains 1/4 of the damage it dealt to other Pokemon.",
	},
	muscleband: {
		inherit: true,
		onBasePower(basePower, user, target, move) {
			if (move.category === 'Physical') {
				return this.chainModify([4710, 4096]);
			}
		},
		onSourceModifyAccuracyPriority: -2,
		onSourceModifyAccuracy(accuracy, target, source, move) {
			if (typeof accuracy === 'number' && move.category === 'Physical') {
				return this.chainModify([4505, 4096]);
			}
		},
		shortDesc: "Holder's physical attacks have 1.15x power and 1.1x accuracy.",
		desc: "Holder's physical attacks have 1.15x power and 1.1x accuracy.",
	},
	wiseglasses: {
		inherit: true,
		onBasePower(basePower, user, target, move) {
			if (move.category === 'Special') {
				return this.chainModify([4710, 4096]);
			}
		},
		onSourceModifyAccuracyPriority: -2,
		onSourceModifyAccuracy(accuracy, target, source, move) {
			if (typeof accuracy === 'number' && move.category === 'Special') {
				return this.chainModify([4505, 4096]);
			}
		},
		shortDesc: "Holder's special attacks have 1.15x power and 1.1x accuracy.",
		desc: "Holder's special attacks have 1.15x power and 1.1x accuracy.",
	},
	bigroot: {
		inherit: true,
		onTryHeal(damage, target, source, effect) {
			const heals = ['drain', 'leechseed', 'ingrain', 'aquaring', 'strengthsap', 'grassyterrain'];
			if (heals.includes(effect.id)) {
				return this.chainModify([6144, 4096]);
			}
		},
		shortDesc: "Holder gains 1.5x HP from draining/Leech Seed/Grassy Terrain.",
		desc: "Holder gains 1.5x HP from draining moves, Aqua Ring, Ingrain, Leech Seed, Strength Sap, and Grassy Terrain.",
	},
	punchingglove: {
		inherit: true,
		onBasePower(basePower, attacker, defender, move) {
			if (move.flags['punch']) {
				this.debug('Punching Glove boost');
				return this.chainModify([4915, 4096]);
			}
		},
		shortDesc: "Holder's punch moves have 1.2x power and do not make contact.",
		desc: "Holder's punch-based attacks have 1.2x power and do not make contact with the target.",
	},
	protectivepads: {
		inherit: true,
		onBasePowerPriority: 23,
		onBasePower(basePower, attacker, defender, move) {
			if (move.flags['contact']) {
				return this.chainModify([4505, 4096]);
			}
		},
		shortDesc: "Contact moves have 1.1x power and ignore contact effects.",
		desc: "Holder's contact moves have 1.1x power and are protected from adverse contact effects.",
	},
	heatrock: {
		inherit: true,
		onResidualOrder: 5,
		onResidualSubOrder: 4,
		onResidual(pokemon) {
			if (['sunnyday', 'desolateland'].includes(this.field.effectiveWeather())) {
				this.heal(pokemon.baseMaxhp / 12);
			}
		},
		shortDesc: "Holder's Sun lasts 8 turns; heals 1/12 max HP/turn in Sun.",
		desc: "Holder's use of Sunny Day lasts 8 turns instead of 5. Heals 1/12 max HP each turn while Sun is active.",
	},
	damprock: {
		inherit: true,
		onResidualOrder: 5,
		onResidualSubOrder: 4,
		onResidual(pokemon) {
			if (['raindance', 'primordialsea'].includes(this.field.effectiveWeather())) {
				this.heal(pokemon.baseMaxhp / 12);
			}
		},
		shortDesc: "Holder's Rain lasts 8 turns; heals 1/12 max HP/turn in Rain.",
		desc: "Holder's use of Rain Dance lasts 8 turns instead of 5. Heals 1/12 max HP each turn while Rain is active.",
	},
	smoothrock: {
		inherit: true,
		onResidualOrder: 5,
		onResidualSubOrder: 4,
		onResidual(pokemon) {
			if (this.field.effectiveWeather() === 'sandstorm') {
				this.heal(pokemon.baseMaxhp / 12);
			}
		},
		shortDesc: "Holder's Sand lasts 8 turns; heals 1/12 max HP/turn in Sand.",
		desc: "Holder's use of Sandstorm lasts 8 turns instead of 5. Heals 1/12 max HP each turn while Sandstorm is active.",
	},
	icyrock: {
		inherit: true,
		onResidualOrder: 5,
		onResidualSubOrder: 4,
		onResidual(pokemon) {
			if (['snow', 'hail'].includes(this.field.effectiveWeather())) {
				this.heal(pokemon.baseMaxhp / 12);
			}
		},
		shortDesc: "Holder's Snow lasts 8 turns; heals 1/12 max HP/turn in Snow.",
		desc: "Holder's use of Snowscape lasts 8 turns instead of 5. Heals 1/12 max HP each turn while Snow or Hail is active.",
	},
	terrainextender: {
		inherit: true,
		onResidualOrder: 5,
		onResidualSubOrder: 4,
		onResidual(pokemon) {
			if (this.field.terrain) {
				this.heal(pokemon.baseMaxhp / 12);
			}
		},
		shortDesc: "Holder's Terrain lasts 8 turns; heals 1/12 max HP in Terrain.",
		desc: "Holder's use of Terrain-setting moves lasts 8 turns instead of 5. Heals 1/12 max HP each turn while any Terrain is active.",
	},
	utilityumbrella: {
		inherit: true,
		onSourceModifyDamage(damage, source, target, move) {
			if (['Fire', 'Water', 'Ice', 'Electric'].includes(move.type)) {
				return this.chainModify([3277, 4096]);
			}
		},
		shortDesc: "Ignores Sun/Rain; 0.8x damage from Fire/Water/Ice/Electric.",
		desc: "Holder ignores the effects of Harsh Sunlight and Rain. Takes 0.8x damage from Fire, Water, Ice, and Electric attacks.",
	},

	// =========================================================================
	// Group D: 12 Brand-New Terastorm Held Items (normal removable items)
	// =========================================================================
	stormlens: {
		name: "Storm Lens",
		spritenum: 539,
		fling: {basePower: 30},
		onSourceModifyAccuracyPriority: -2,
		onSourceModifyAccuracy(accuracy) {
			if (typeof accuracy === 'number') {
				return this.chainModify([4915, 4096]);
			}
		},
		onBasePowerPriority: 15,
		onBasePower() {
			if (this.field.weather || this.field.terrain) {
				return this.chainModify([4505, 4096]);
			}
		},
		num: -1031,
		gen: 9,
		shortDesc: "1.2x accuracy; 1.1x power while weather or terrain is active.",
		desc: "The accuracy of moves used by the holder is 1.2x. While any weather or terrain is active, the holder's attacks have 1.1x power.",
	},
	crystalvest: {
		name: "Crystal Vest",
		spritenum: 581,
		fling: {basePower: 80},
		onModifyDefPriority: 1,
		onModifyDef() {
			return this.chainModify(1.5);
		},
		onDisableMove(pokemon) {
			for (const moveSlot of pokemon.moveSlots) {
				const move = this.dex.moves.get(moveSlot.id);
				if (move.category === 'Status' && move.id !== 'mefirst') {
					pokemon.disableMove(moveSlot.id);
				}
			}
		},
		num: -1032,
		gen: 9,
		shortDesc: "Holder's Def is 1.5x, but it can only select damaging moves.",
		desc: "Holder's Defense is 1.5x, but it can only select damaging moves (like Assault Vest for Defense).",
	},
	surgecapacitor: {
		name: "Surge Capacitor",
		spritenum: 60,
		fling: {basePower: 40},
		boosts: {
			spa: 1,
			spe: 1,
		},
		num: -1033,
		gen: 9,
		shortDesc: "When any active Pokemon Terastallizes: +1 SpA, +1 Spe. Single use.",
		desc: "Single use. Automatically consumed when any active Pokemon Terastallizes, raising the holder's Sp. Atk and Speed by 1 stage.",
	},
	groundingrod: {
		name: "Grounding Rod",
		spritenum: 273,
		fling: {basePower: 70},
		onSourceModifyDamage(damage, source, target, move) {
			if (['Electric', 'Ground', 'Rock'].includes(move.type)) {
				return this.chainModify([3072, 4096]);
			}
		},
		onSetStatus(status, target, source, effect) {
			if (status.id === 'par') {
				if ((effect as Move)?.status) {
					this.add('-immune', target, '[from] item: Grounding Rod');
				}
				return false;
			}
		},
		num: -1034,
		gen: 9,
		shortDesc: "0.75x Electric/Ground/Rock damage taken; immune to paralysis.",
		desc: "Holder takes 0.75x damage from Electric, Ground, and Rock attacks and cannot be paralyzed.",
	},
	prismcloak: {
		name: "Prism Cloak",
		spritenum: 750,
		fling: {basePower: 30},
		onSourceModifyDamage(damage, source, target, move) {
			if (target.getMoveHitData(move).typeMod > 0) {
				return this.chainModify([3277, 4096]);
			}
		},
		num: -1035,
		gen: 9,
		shortDesc: "Holder takes 0.8x damage from super-effective attacks.",
		desc: "Holder takes 0.8x damage from super-effective attacks.",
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
		num: -1036,
		gen: 9,
		shortDesc: "1.25x pivot move power; heals 1/8 max HP when pivoting out.",
		desc: "Holder's pivoting moves (e.g. U-turn, Volt Switch) have 1.25x power. When pivoting out via a move, restores 1/8 of max HP.",
	},
	emberheart: {
		name: "Ember Heart",
		spritenum: 61,
		fling: {basePower: 60},
		onSetStatus(status, target, source, effect) {
			if (status.id === 'brn' || status.id === 'frz') {
				if ((effect as Move)?.status) {
					this.add('-immune', target, '[from] item: Ember Heart');
				}
				return false;
			}
		},
		onDamagingHit(damage, target, source, move) {
			if ((move.type === 'Fire' || move.type === 'Ice') && target.hp && target.useItem()) {
				const stat: BoostID = target.getStat('atk', true, true) >= target.getStat('spa', true, true) ? 'atk' : 'spa';
				this.boost({[stat]: 1}, target, target, this.effect);
			}
		},
		num: -1037,
		gen: 9,
		shortDesc: "Immune to burn/freeze; +1 Atk/SpA if hit by Fire/Ice. Single use.",
		desc: "Holder cannot be burned or frozen. Single use: raises higher attacking stat (Atk or SpA) by 1 stage when hit by a Fire- or Ice-type attack.",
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
		num: -1038,
		gen: 9,
		shortDesc: "0.6x priority damage taken; contact lowers attacker's Spe by 1.",
		desc: "Holder takes 0.6x damage from priority moves. Attackers making contact with the holder have their Speed lowered by 1 stage.",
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
		num: -1039,
		gen: 9,
		shortDesc: "1.4x damage vs a Terastallized target. Single use.",
		desc: "Single use. Consumed to boost the holder's attack by 1.4x damage when hitting a Terastallized target.",
	},
	resonantbell: {
		name: "Resonant Bell",
		spritenum: 713,
		fling: {basePower: 40},
		onBasePowerPriority: 15,
		onBasePower(basePower, user, target, move) {
			if (move.flags['sound']) {
				return this.chainModify([4915, 4096]);
			}
		},
		onTryHit(target, source, move) {
			if (target !== source && move.flags['sound']) {
				this.add('-immune', target, '[from] item: Resonant Bell');
				return null;
			}
		},
		num: -1040,
		gen: 9,
		shortDesc: "1.2x power to sound moves; holder is immune to sound moves.",
		desc: "Holder's sound-based moves have 1.2x power and the holder is immune to opposing sound-based moves.",
	},
	zephyrwings: {
		name: "Zephyr Wings",
		spritenum: 149,
		fling: {basePower: 30},
		onModifySpe(spe, pokemon) {
			if (pokemon.hp === pokemon.maxhp) {
				return this.chainModify([4710, 4096]);
			}
		},
		onDamage(damage, target, source, effect) {
			if (effect.id === 'stealthrock') {
				return Math.floor(damage / 2) || 1;
			}
		},
		num: -1041,
		gen: 9,
		shortDesc: "1.15x Speed at full HP; takes halved Stealth Rock damage.",
		desc: "Holder's Speed is 1.15x while at full HP, and it takes half damage from Stealth Rock.",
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
		num: -1042,
		gen: 9,
		shortDesc: "0.65x damage on a hit dropping HP to/below 50%. Single use.",
		desc: "Single use. Reduces damage taken by 35% (0.65x) from a hit that would reduce the holder to 50% HP or lower.",
	},
};
