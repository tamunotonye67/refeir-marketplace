export type Top100MonthId = 'dec-2026' | 'nov-2026' | 'oct-2026' | 'sep-2026';

export type Top100PrizeKind = 'CASH' | 'AIRPODS' | 'TREASURE_BOX';

export interface Top100PrizeSlot {
  id: string;
  kind: Top100PrizeKind;
  amountLabel?: string;
  name: string;
  countLabel: string;
}

export interface Top100MonthPrizeConfig {
  monthId: Top100MonthId;
  monthLabel: string;
  monthWord: string;
  prizesAnnounced: boolean;
  note: string;
  slots: [Top100PrizeSlot, Top100PrizeSlot, Top100PrizeSlot];
}

export const TOP100_PRIZES_STORAGE_KEY = 'refeir_top100_prizes_v1';
export const TOP100_PRIZES_UPDATED_EVENT = 'refeir-top100-prizes-updated';

const createDefaultSlots = (): [Top100PrizeSlot, Top100PrizeSlot, Top100PrizeSlot] => [
  {
    id: 'slot-cash',
    kind: 'CASH',
    amountLabel: '$500',
    name: 'Cash',
    countLabel: '2 prizes',
  },
  {
    id: 'slot-airpods',
    kind: 'AIRPODS',
    name: 'Apple AirPods Pro 3',
    countLabel: '2 prizes',
  },
  {
    id: 'slot-treasure',
    kind: 'TREASURE_BOX',
    name: 'Refeir Treasure Box',
    countLabel: '2 prizes',
  },
];

export const DEFAULT_TOP100_PRIZES: Record<Top100MonthId, Top100MonthPrizeConfig> = {
  'dec-2026': {
    monthId: 'dec-2026',
    monthLabel: 'December 2026',
    monthWord: 'December',
    prizesAnnounced: true,
    note: 'December prizes. Winners are drawn with an equal chance at random from the top 100.',
    slots: createDefaultSlots(),
  },
  'nov-2026': {
    monthId: 'nov-2026',
    monthLabel: 'November 2026',
    monthWord: 'November',
    prizesAnnounced: true,
    note: 'November prizes. Winners are drawn with an equal chance at random from the top 100.',
    slots: createDefaultSlots(),
  },
  'oct-2026': {
    monthId: 'oct-2026',
    monthLabel: 'October 2026',
    monthWord: 'October',
    prizesAnnounced: true,
    note: 'October prizes. Winners are drawn with an equal chance at random from the top 100.',
    slots: createDefaultSlots(),
  },
  'sep-2026': {
    monthId: 'sep-2026',
    monthLabel: 'September 2026',
    monthWord: 'September',
    prizesAnnounced: true,
    note: 'September prizes. Winners are drawn with an equal chance at random from the top 100.',
    slots: createDefaultSlots(),
  },
};

export function loadTop100Prizes(): Record<Top100MonthId, Top100MonthPrizeConfig> {
  try {
    const raw = localStorage.getItem(TOP100_PRIZES_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_TOP100_PRIZES);
    const parsed = JSON.parse(raw) as Partial<Record<Top100MonthId, Top100MonthPrizeConfig>>;
    const merged = structuredClone(DEFAULT_TOP100_PRIZES);
    (Object.keys(merged) as Top100MonthId[]).forEach(id => {
      if (parsed[id]) {
        merged[id] = {
          ...merged[id],
          ...parsed[id],
          slots:
            Array.isArray(parsed[id]?.slots) && parsed[id]!.slots.length === 3
              ? parsed[id]!.slots
              : merged[id].slots,
        };
      }
    });
    return merged;
  } catch {
    return structuredClone(DEFAULT_TOP100_PRIZES);
  }
}

export function saveTop100Prizes(configs: Record<Top100MonthId, Top100MonthPrizeConfig>): void {
  try {
    localStorage.setItem(TOP100_PRIZES_STORAGE_KEY, JSON.stringify(configs));
    window.dispatchEvent(new CustomEvent(TOP100_PRIZES_UPDATED_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function resetTop100Prizes(): Record<Top100MonthId, Top100MonthPrizeConfig> {
  const fresh = structuredClone(DEFAULT_TOP100_PRIZES);
  saveTop100Prizes(fresh);
  return fresh;
}
