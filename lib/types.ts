export interface Item {
  id: string
  name: string
  sku: string
  description: string | null
  category: string | null
  unit: string
  current_stock: number
  min_stock: number
  price: number
  created_at: string
  updated_at: string
}

export interface Transaction {
  id: string
  item_id: string
  type: 'in' | 'out'
  quantity: number
  notes: string | null
  reference_number: string | null
  created_at: string
  items?: {
    name: string
    sku: string
    unit: string
  }
}

export interface Profile {
  id: string
  username: string | null
  role: 'admin' | 'user'
  created_at: string
  updated_at: string
}

export interface UserWithProfile {
  id: string
  email: string
  profile: Profile | null
}
