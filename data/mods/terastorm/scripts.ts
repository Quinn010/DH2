import {TERA_SHARD_TYPES} from './items';

export const Scripts: ModdedBattleScriptsData = {
	gen: 9,
	actions: {
		inherit: true,
		canTerastallize(pokemon) {
			if (pokemon.getItem().zMove || pokemon.canMegaEvo || this.dex.gen !== 9) {
				return null;
			}
			const shardType = TERA_SHARD_TYPES[pokemon.item];
			if (shardType) {
				pokemon.teraType = shardType;
				return shardType;
			}
			return null;
		},
	},
};
