import type { RewardItem } from '@altterisk/game-hub';
import { artUrl } from './assets';
import type { Reward } from './data';

type Wallets = Record<string, [string, string | null]>;

/** A reward or price as an icon + name. */
export function walletOf(wallets: Wallets | undefined, kind: string, key: string): { name: string; icon: string | null } {
  const w = wallets?.[`${kind}:${key}`];
  return { name: w?.[0] ?? key, icon: w?.[1] ? artUrl(w[1]) : null };
}

export function WalletIcon({ src }: { src: string | null }) {
  return src ? <img src={src} alt="" loading="lazy" /> : <span className="montd-wallet-none" aria-hidden="true" />;
}

/** Game rewards -> hub RewardGrid items (probability in %, as the game stores it). */
export function rewardItems(list: Reward[] | undefined, wallets: Wallets | undefined): RewardItem[] {
  return (list ?? []).map(([kind, key, count, prob], i) => {
    const w = walletOf(wallets, kind, key);
    return {
      key: `${kind}:${key}:${i}`,
      icon: <WalletIcon src={w.icon} />,
      name: w.name,
      amount: count,
      ...(prob !== undefined && prob > 0 ? { chance: prob / 100 } : {}),
      // characters open their page; everything else opens where-to-get
      href: kind === 'unit' ? undefined : `/get/${encodeURIComponent(kind)}/${encodeURIComponent(key)}`,
    };
  });
}
