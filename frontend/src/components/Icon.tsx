const shapes: Record<string, string> = {
  bag: 'M8 15h28v22H8zM16 15v-5a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v5M15 15v22M29 15v22',
  plane: 'm6 24 6 1 7-5L8 10l5-1 14 7 6-4c3-2 6-1 6 1s-2 4-5 5L15 29c-3 1-6 0-9-5ZM7 38h30',
  passport: 'M10 5h24v34H10zM17 32h10M15 18a7 7 0 1 0 14 0 7 7 0 1 0-14 0h14M22 11c-4 4-4 10 0 14 4-4 4-10 0-14',
  shield: 'M22 5 8 10v11c0 9 6 15 14 18 8-3 14-9 14-18V10zM15 22l5 5 9-10',
  hotel: 'M6 36V10M6 30h32v6M38 30v-6a6 6 0 0 0-6-6H18v12M8.5 21a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0',
  ship: 'M7 26h30l-4 10H11zM12 26v-9h20v9M18 17v-7h8v7M5 41c3-3 6-3 9 0 3-3 6-3 9 0 3-3 6-3 9 0 2-2 4-3 7-2',
  people: 'M10 15a6 6 0 1 0 12 0 6 6 0 1 0-12 0M5 37c0-8 5-12 11-12s11 4 11 12M28 9.5a6 6 0 0 1 0 11M32 26c4 1.5 7 5 7 11',
  support: 'M8 26v-4a14 14 0 0 1 28 0v4M8 24h5v10H8zM31 24h5v10h-5zM34 34c0 4-4 5-9 5'
};
export default function Icon({ name }: { name: string }) {
  return <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={shapes[name] ?? shapes.bag} /></svg>;
}
