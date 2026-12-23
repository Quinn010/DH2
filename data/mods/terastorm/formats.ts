import {FormatData} from '../../../sim/dex-formats';

export const Formats: FormatData[] = [
	{
		name: "[Gen 9] Terastorm",
		desc: `Pokémon can only Terastallize while holding one of 18 type-specific Tera Shards, each unlocking a unique Terastorm effect. Teams may also equip up to 1 Storm Core alongside an expanded and rebalanced item pool.`,
		mod: 'terastorm',
		ruleset: [
			'Standard',
			'Sleep Moves Clause',
			'!Sleep Clause Mod',
			'Terastorm Clause',
			'Storm Core Clause',
		],
		banlist: [
			'Uber', 'AG', 'Arena Trap', 'Moody', 'Sand Veil', 'Shadow Tag', 'Snow Cloak',
			'King\'s Rock', 'Razor Fang', 'Baton Pass', 'Last Respects', 'Shed Tail',
		],
	},
];
