export type FortuneTone = 'Affirmative' | 'Uncertain' | 'Negative';

export interface Fortune {
  id: number;
  text: string;
  tone: FortuneTone;
}

export const FORTUNES: readonly Fortune[] = [
  { id: 1, text: 'It is certain', tone: 'Affirmative' },
  { id: 2, text: 'It is decidedly so', tone: 'Affirmative' },
  { id: 3, text: 'Without a doubt', tone: 'Affirmative' },
  { id: 4, text: 'Yes definitely', tone: 'Affirmative' },
  { id: 5, text: 'You may rely on it', tone: 'Affirmative' },
  { id: 6, text: 'As I see it, yes', tone: 'Affirmative' },
  { id: 7, text: 'Most likely', tone: 'Affirmative' },
  { id: 8, text: 'Outlook good', tone: 'Affirmative' },
  { id: 9, text: 'Yes', tone: 'Affirmative' },
  { id: 10, text: 'Signs point to yes', tone: 'Affirmative' },
  { id: 11, text: 'Reply hazy, try again', tone: 'Uncertain' },
  { id: 12, text: 'Ask again later', tone: 'Uncertain' },
  { id: 13, text: 'Better not tell you now', tone: 'Uncertain' },
  { id: 14, text: 'Cannot predict now', tone: 'Uncertain' },
  { id: 15, text: 'Concentrate and ask again', tone: 'Uncertain' },
  { id: 16, text: "Don't count on it", tone: 'Negative' },
  { id: 17, text: 'My reply is no', tone: 'Negative' },
  { id: 18, text: 'My sources say no', tone: 'Negative' },
  { id: 19, text: 'Outlook not so good', tone: 'Negative' },
  { id: 20, text: 'Very doubtful', tone: 'Negative' },
];

export function createShuffledDeck(excludeFirstId?: number): Fortune[] {
  const deck = [...FORTUNES];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (excludeFirstId !== undefined && deck.length > 1 && deck[0].id === excludeFirstId) {
    const swapIdx = 1 + Math.floor(Math.random() * (deck.length - 1));
    [deck[0], deck[swapIdx]] = [deck[swapIdx], deck[0]];
  }
  return deck;
}
