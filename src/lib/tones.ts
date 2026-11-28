import type { Tone } from '@/lib/constants'

export const TONES: Record<Tone, { soft: string; ink: string; solid: string }> = {
  lilac: { soft: 'bg-[#ece5ff]', ink: 'text-[#5433c6]', solid: 'bg-[#7b59ef]' },
  sky: { soft: 'bg-[#dceaff]', ink: 'text-[#22508f]', solid: 'bg-[#3f7be0]' },
  rose: { soft: 'bg-[#ffe1ea]', ink: 'text-[#a52a56]', solid: 'bg-[#e0507f]' },
  butter: { soft: 'bg-[#fff0bf]', ink: 'text-[#7d5a07]', solid: 'bg-[#e8b21c]' },
  mint: { soft: 'bg-[#d8f3e6]', ink: 'text-[#1d7451]', solid: 'bg-[#2fa478]' },
  peach: { soft: 'bg-[#ffe5d8]', ink: 'text-[#a3441a]', solid: 'bg-[#f07a45]' },
  sand: { soft: 'bg-[#f2e8db]', ink: 'text-[#72532a]', solid: 'bg-[#b88a4f]' },
  orchid: { soft: 'bg-[#f5e0ff]', ink: 'text-[#7c2aa3]', solid: 'bg-[#b456dc]' },
  slate: { soft: 'bg-[#e1e6f2]', ink: 'text-[#36466a]', solid: 'bg-[#5a6c96]' },
  mist: { soft: 'bg-[#eeebf4]', ink: 'text-[#585270]', solid: 'bg-[#8a83a3]' },
}

const AVATAR_TONES: Tone[] = ['lilac', 'peach', 'mint', 'sky', 'rose', 'butter', 'orchid']

export function toneFor(seed: string): Tone {
  let hash = 0
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length]
}
