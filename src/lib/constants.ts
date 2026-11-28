import {
  ArmchairIcon,
  BasketballIcon,
  BookOpenIcon,
  DeviceMobileIcon,
  GuitarIcon,
  MotorcycleIcon,
  PuzzlePieceIcon,
  ShapesIcon,
  TShirtIcon,
  WrenchIcon,
  type Icon,
} from '@phosphor-icons/react'
import type { CategoryId, Condition } from '@/types'

export interface Category {
  id: CategoryId
  label: string
  short: string
  icon: Icon
  tone: Tone
}

export type Tone = 'lilac' | 'sky' | 'rose' | 'butter' | 'mint' | 'peach' | 'sand' | 'orchid' | 'slate' | 'mist'

export const CATEGORIES: Category[] = [
  { id: 'tech', label: 'Phones & tech', short: 'Tech', icon: DeviceMobileIcon, tone: 'sky' },
  { id: 'home', label: 'Home & living', short: 'Home', icon: ArmchairIcon, tone: 'lilac' },
  { id: 'fashion', label: 'Clothes & shoes', short: 'Fashion', icon: TShirtIcon, tone: 'rose' },
  { id: 'books', label: 'Books & media', short: 'Books', icon: BookOpenIcon, tone: 'butter' },
  { id: 'sports', label: 'Sports & outdoors', short: 'Sports', icon: BasketballIcon, tone: 'mint' },
  { id: 'kids', label: 'Kids & toys', short: 'Kids', icon: PuzzlePieceIcon, tone: 'peach' },
  { id: 'tools', label: 'Tools & DIY', short: 'Tools', icon: WrenchIcon, tone: 'sand' },
  { id: 'hobbies', label: 'Music & hobbies', short: 'Hobbies', icon: GuitarIcon, tone: 'orchid' },
  { id: 'vehicles', label: 'Bikes & vehicles', short: 'Vehicles', icon: MotorcycleIcon, tone: 'slate' },
  { id: 'other', label: 'Something else', short: 'Other', icon: ShapesIcon, tone: 'mist' },
]

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<CategoryId, Category>

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id)

export const CONDITIONS: { id: Condition; label: string; hint: string }[] = [
  { id: 'new', label: 'New', hint: 'Unused, maybe still boxed' },
  { id: 'like_new', label: 'Like new', hint: 'Used a few times, no marks' },
  { id: 'good', label: 'Good', hint: 'Works well, small signs of use' },
  { id: 'fair', label: 'Fair', hint: 'Visible wear, still does the job' },
]

export const CONDITION_LABEL = Object.fromEntries(CONDITIONS.map((c) => [c.id, c.label])) as Record<Condition, string>

export const CITIES = [
  'Ahmedabad',
  'Bengaluru',
  'Bhopal',
  'Bhubaneswar',
  'Chandigarh',
  'Chennai',
  'Coimbatore',
  'Delhi',
  'Goa',
  'Gurugram',
  'Guwahati',
  'Hyderabad',
  'Indore',
  'Jaipur',
  'Kochi',
  'Kolkata',
  'Lucknow',
  'Mangaluru',
  'Mumbai',
  'Mysuru',
  'Nagpur',
  'Noida',
  'Patna',
  'Pune',
  'Surat',
  'Thiruvananthapuram',
  'Vadodara',
  'Visakhapatnam',
]

export const LIMITS = {
  title: 70,
  description: 800,
  wants: 160,
  note: 400,
  message: 1000,
  bio: 200,
  name: 40,
  images: 5,
  wantCategories: 4,
} as const

export const PAGE_SIZE = 20
