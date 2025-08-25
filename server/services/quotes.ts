const kindnessQuotes = [
  {
    quote: "No act of kindness, no matter how small, is ever wasted.",
    author: "Aesop"
  },
  {
    quote: "Be kind whenever possible. It is always possible.",
    author: "Dalai Lama"
  },
  {
    quote: "Kindness is a language which the deaf can hear and the blind can see.",
    author: "Mark Twain"
  },
  {
    quote: "The best way to find yourself is to lose yourself in the service of others.",
    author: "Mahatma Gandhi"
  },
  {
    quote: "We make a living by what we get, but we make a life by what we give.",
    author: "Winston Churchill"
  },
  {
    quote: "Carry out a random act of kindness, with no expectation of reward, safe in the knowledge that one day someone might do the same for you.",
    author: "Princess Diana"
  },
  {
    quote: "Remember there's no such thing as a small act of kindness. Every act creates a ripple with no logical end.",
    author: "Scott Adams"
  },
  {
    quote: "Kindness is the sunshine in which virtue grows.",
    author: "Robert Green Ingersoll"
  },
  {
    quote: "How wonderful it is that nobody need wait a single moment before starting to improve the world.",
    author: "Anne Frank"
  },
  {
    quote: "The simple act of caring is heroic.",
    author: "Edward Albert"
  }
];

export function getDailyQuote(): { quote: string; author: string } {
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
  const quoteIndex = dayOfYear % kindnessQuotes.length;
  return kindnessQuotes[quoteIndex];
}
