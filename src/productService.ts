import site from '../content/site.json'

export interface Product {
  id: string
  name: string
  category: string
  price: number
  image?: string
  description?: string
  inStock: boolean
}

type RawProduct = Partial<Omit<Product, 'id' | 'price'>> & { price?: number | string; visible?: boolean }

const files = import.meta.glob<RawProduct>('../content/products/*.json', { eager: true, import: 'default' })

// The only place that knows where products come from. Swap this body to move to an API later.
export function getProducts(): Product[] {
  return Object.entries(files)
    .filter(([, p]) => p.visible !== false && p.name && Number(p.price) > 0)
    .map(([path, p]) => ({
      id: path.split('/').pop()!.replace('.json', ''),
      name: p.name!,
      category: p.category || 'Other',
      price: Number(p.price),
      image: p.image || undefined,
      description: p.description || undefined,
      inStock: p.inStock !== false,
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export const shop = site
