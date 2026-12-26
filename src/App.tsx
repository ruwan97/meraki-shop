import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { getProducts, shop } from './productService'
import { buildOrderUrl, cartTotal, rupees, type CartLine } from './whatsapp'

const products = getProducts()
const categories = ['All', ...new Set(products.map((p) => p.category))]
const CART_KEY = 'meraki-cart'

function loadCart(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '{}')
  } catch {
    return {}
  }
}

export default function App() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [cart, setCart] = useState(loadCart)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // Storage blocked: the cart still works until the page is closed.
    }
  }, [cart])

  // Items removed or sold out since the last visit drop out of the cart here.
  const lines: CartLine[] = products
    .filter((p) => p.inStock && cart[p.id] > 0)
    .map((product) => ({ product, qty: cart[product.id] }))
  const count = lines.reduce((n, l) => n + l.qty, 0)

  const visible = useMemo(
    () =>
      products.filter(
        (p) =>
          (category === 'All' || p.category === category) &&
          p.name.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [query, category],
  )

  const change = (id: string, by: number) =>
    setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] || 0) + by) }))

  function order(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const get = (k: string) => String(f.get(k) || '').trim()
    window.location.href = buildOrderUrl(shop.whatsapp, lines, {
      name: get('name'),
      phone: get('phone'),
      address: get('address'),
    })
  }

  return (
    <>
      <header>
        <strong>{shop.shopName}</strong>
        <button onClick={() => setOpen(!open)}>{open ? 'Back to items' : `Cart (${count})`}</button>
      </header>

      {open ? (
        <main className="cart">
          <h1>Your cart</h1>
          {lines.length === 0 && <p>Your cart is empty.</p>}
          {lines.map(({ product, qty }) => (
            <div className="line" key={product.id}>
              <span>
                {product.name}
                <small>{rupees(product.price * qty)}</small>
              </span>
              <span className="qty">
                <button aria-label={`Remove one ${product.name}`} onClick={() => change(product.id, -1)}>−</button>
                {qty}
                <button aria-label={`Add one ${product.name}`} onClick={() => change(product.id, 1)}>+</button>
              </span>
            </div>
          ))}
          {lines.length > 0 && (
            <form onSubmit={order}>
              <p className="total">Total: {rupees(cartTotal(lines))}</p>
              <label>Name<input name="name" required autoComplete="name" /></label>
              <label>Phone<input name="phone" type="tel" required autoComplete="tel" /></label>
              <label>Address<textarea name="address" required rows={3} autoComplete="street-address" /></label>
              <button type="submit">Order on WhatsApp</button>
              <small>We will confirm price, stock and delivery on WhatsApp.</small>
            </form>
          )}
        </main>
      ) : (
        <main>
          <h1>Our items</h1>
          <input type="search" placeholder="Search items" aria-label="Search items" value={query} onChange={(e) => setQuery(e.target.value)} />
          <nav>
            {categories.map((c) => (
              <button key={c} aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>
            ))}
          </nav>
          {visible.length === 0 && <p>No items found.</p>}
          <div className="grid">
            {visible.map((p) => (
              <article key={p.id}>
                {p.image ? <img src={p.image} alt={p.name} loading="lazy" /> : <div className="noimg">No photo</div>}
                <h2>{p.name}</h2>
                {p.description && <p>{p.description}</p>}
                <b>{rupees(p.price)}</b>
                <button disabled={!p.inStock} onClick={() => change(p.id, 1)}>
                  {!p.inStock ? 'Out of stock' : cart[p.id] ? `Add to cart (${cart[p.id]})` : 'Add to cart'}
                </button>
              </article>
            ))}
          </div>
        </main>
      )}
    </>
  )
}
