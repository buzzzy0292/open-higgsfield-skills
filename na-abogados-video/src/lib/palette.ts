export const C = {
	bg: '#050505',
	logoBg: '#111111', // exact background of the supplied dark logo files
	goldDeep: '#8a6a2f',
	gold: '#d4af37',
	goldLight: '#f5e6b8',
	steel: '#6b7078',
	marble: '#ece9e2',
};

export const GOLD_GRADIENT = `linear-gradient(135deg, ${C.goldDeep} 0%, ${C.gold} 50%, ${C.goldLight} 100%)`;

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
