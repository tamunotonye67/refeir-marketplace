export type Top100MonthId = 'dec-2026' | 'nov-2026' | 'oct-2026' | 'sep-2026';

export type Top100PrizeKind = 'CASH' | 'AIRPODS' | 'TREASURE_BOX';

export interface Top100PrizeSlot {
  id: string;
  kind: Top100PrizeKind;
  amountLabel?: string;
  name: string;
  countLabel: string;
}

export interface Top100WinnerEntry {
  name: string;
  prize: string;
  avatar: string;
}

export interface Top100MonthPrizeConfig {
  monthId: Top100MonthId;
  monthLabel: string;
  monthWord: string;
  prizesAnnounced: boolean;
  note: string;
  boostEnabled?: boolean;
  boostTitle?: string;
  boostDesc?: string;
  slots: [Top100PrizeSlot, Top100PrizeSlot, Top100PrizeSlot];
  winners?: Top100WinnerEntry[];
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
    boostEnabled: true,
    boostTitle: '2x qualifying earnings',
    boostDesc: 'Qualifying earnings received December 15 – 22 (UTC) count 2x toward your campaign rank.',
    slots: createDefaultSlots(),
  },
  'nov-2026': {
    monthId: 'nov-2026',
    monthLabel: 'November 2026',
    monthWord: 'November',
    prizesAnnounced: true,
    note: 'November prizes. Winners are drawn with an equal chance at random from the top 100.',
    slots: createDefaultSlots(),
    winners: [
      {
        name: 'Amina Diallo',
        prize: '$500 Cash',
        avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=240&auto=format&fit=crop&q=80',
      },
      {
        name: 'Chidi Nwosu',
        prize: 'Apple AirPods Pro 3',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&auto=format&fit=crop&q=80',
      },
      {
        name: 'Kwame Boateng',
        prize: 'Refeir Treasure Box',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=240&auto=format&fit=crop&q=80',
      },
    ],
  },
  'oct-2026': {
    monthId: 'oct-2026',
    monthLabel: 'October 2026',
    monthWord: 'October',
    prizesAnnounced: true,
    note: 'October prizes. Winners are drawn with an equal chance at random from the top 100.',
    slots: createDefaultSlots(),
    winners: [
      {
        name: 'Wanjiku Kamau',
        prize: '$500 Cash',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=240&auto=format&fit=crop&q=80',
      },
      {
        name: 'Tariq Al-Mansoor',
        prize: 'Apple AirPods Pro 3',
        avatar: 'https://images.unsplash.com/photo-1507152832244-10d45c7eda57?w=240&auto=format&fit=crop&q=80',
      },
      {
        name: 'Zainab Adeyemi',
        prize: 'Refeir Treasure Box',
        avatar: 'https://images.unsplash.com/photo-1589156280159-27698a70f29e?w=240&auto=format&fit=crop&q=80',
      },
    ],
  },
  'sep-2026': {
    monthId: 'sep-2026',
    monthLabel: 'September 2026',
    monthWord: 'September',
    prizesAnnounced: true,
    note: 'September prizes. Winners are drawn with an equal chance at random from the top 100.',
    slots: createDefaultSlots(),
    winners: [
      {
        name: 'Nia Mwangi',
        prize: '$500 Cash',
        avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=240&auto=format&fit=crop&q=80',
      },
      {
        name: 'Tshepo Mohlala',
        prize: 'Apple AirPods Pro 3',
        avatar: 'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?w=240&auto=format&fit=crop&q=80',
      },
      {
        name: 'Kelechi Okafor',
        prize: 'Refeir Treasure Box',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=240&auto=format&fit=crop&q=80',
      },
    ],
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
          winners:
            Array.isArray(parsed[id]?.winners) && parsed[id]!.winners!.length > 0
              ? parsed[id]!.winners
              : merged[id].winners,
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
