import type { Product } from '../../types/shop'
export const starterProducts: Product[] = [
  {
    id: 1,
    name: 'Everyday carry tote',
    category: 'Accessories',
    price: 1899,
    stock: 18,
    image:
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85',
    badge: 'BESTSELLER',
    description: 'A roomy canvas tote made for wherever the day takes you.',
  },
  {
    id: 2,
    name: 'Studio ceramic set',
    category: 'Home',
    price: 2699,
    stock: 12,
    image:
      'https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?auto=format&fit=crop&w=900&q=85',
    description: 'Hand-finished stoneware for slow mornings and long dinners.',
  },
  {
    id: 3,
    name: 'Soft knit sweater',
    category: 'Clothing',
    price: 3999,
    stock: 9,
    image:
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=85',
    badge: 'JUST IN',
    description: 'An easy layer in a soft cotton blend, cut for everyday comfort.',
  },
  {
    id: 4,
    name: 'Sunday market bag',
    category: 'Accessories',
    price: 1499,
    stock: 24,
    image:
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=85',
    description: 'Your dependable companion for market runs and little adventures.',
  },
  {
    id: 5,
    name: 'Contour glass vase',
    category: 'Home',
    price: 2299,
    stock: 7,
    image:
      'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=900&q=85',
    description: 'Sculptural clear glass that makes even a single stem feel special.',
  },
  {
    id: 6,
    name: 'Relaxed cotton shirt',
    category: 'Clothing',
    price: 3499,
    stock: 15,
    image:
      'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85',
    badge: 'MADE TO LAST',
    description: 'A crisp, breathable staple with a comfortably relaxed fit.',
  },
]
