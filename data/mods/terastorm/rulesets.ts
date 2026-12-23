import {TERA_SHARD_TYPES, STORM_CORE_IDS} from './items';

export const Rulesets: import('../../../sim/dex-formats').ModdedFormatDataTable = {
	terastormclause: {
		effectType: 'Rule',
		name: 'Terastorm Clause',
		desc: "Pok&eacute;mon can only Terastallize if they hold a Tera Shard, which sets their Tera Type and activates a unique Terastorm effect. Tera Shards cannot be removed.",
		onValidateSet(set) {
			const itemId = this.dex.toID(set.item);
			const shardType = TERA_SHARD_TYPES[itemId];
			if (!shardType) return;
			const species = this.dex.species.get(set.species);
			if (species.forceTeraType && species.forceTeraType !== shardType) {
				return [`${set.name || set.species} can only Terastallize into ${species.forceTeraType}, so it cannot hold ${this.dex.items.get(itemId).name}.`];
			}
			set.teraType = shardType;
		},
		onBegin() {
			this.add('rule', 'Terastorm Clause: Only Pokémon holding a Tera Shard can Terastallize');
			for (const pokemon of this.getAllPokemon()) {
				pokemon.canTerastallize = this.actions.canTerastallize(pokemon);
			}
		},
		onAfterTerastallization() {
			for (const active of this.getAllActive()) {
				if (active.hp && active.hasItem('surgecapacitor')) {
					active.useItem();
				}
			}
		},
	},
	stormcoreclause: {
		effectType: 'ValidatorRule',
		name: 'Storm Core Clause',
		desc: "Limits each team to at most one Storm Core item.",
		onValidateTeam(team) {
			const cores: string[] = [];
			for (const set of team) {
				const itemId = this.dex.toID(set.item);
				if (STORM_CORE_IDS.has(itemId)) {
					cores.push(this.dex.items.get(itemId).name);
				}
			}
			if (cores.length > 1) {
				return [`You may only bring one Storm Core item per team (found: ${cores.join(', ')}).`];
			}
		},
		onBegin() {
			this.add('rule', 'Storm Core Clause: Limit one Storm Core item per team');
		},
	},
};
