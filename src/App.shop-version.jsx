import { useEffect, useState } from 'react';
import './App.css';
import AdminDashboard from './AdminDashboard';
import ManagerDashboard from './ManagerDashboard';
import AuditorDashboard from './AuditorDashboard';
import Login from './App.login-backup';

const HERO = '/images/urbanx-hero.jpg';


const CATEGORIES = [
  { label: 'HOODIES', key: 'Hoodies', img: '/images/category-hoodies.jpg', icon: 'hoodie' },
  { label: 'T-SHIRTS', key: 'T-Shirts', img: '/images/category-tshirts.jpg', icon: 'tee' },
  { label: 'PANTS', key: 'Pants', img: '/images/category-pants.jpg', icon: 'pants' },
  { label: 'JACKETS', key: 'Jackets', img: '/images/category-jackets.jpg', icon: 'jacket' },
  { label: 'ACCESSORIES', key: 'Accessories', img: '/images/category-accessories.jpg', icon: 'cap' },
];

const FEATURES = [
  ['truck', 'FREE SHIPPING', 'On orders over $100'],
  ['return', 'EASY RETURNS', '30-day returns'],
  ['shield', 'SECURE PAYMENT', '100% secure checkout'],
  ['headset', 'CUSTOMER SUPPORT', '24/7 support'],
];
const FOOTER = {
  SHOP: ['All Products', 'Hoodies', 'T-Shirts', 'Pants', 'Jackets', 'Accessories', 'Sale'],
  'CUSTOMER CARE': ['Contact Us', 'Shipping & Delivery', 'Returns & Exchanges', 'Size Guide', 'Track Order', 'FAQ'],
  COMPANY: ['About Us', 'Our Story', 'Sustainability', 'Careers', 'Wholesale'],
};

function Icon({ name, size = 22 }) {
  const p = {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round',
  };
  const d = {
    search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>,
    bag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    heart: <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" />,
    truck: <><path d="M2 6h12v10H2zM14 9h4l3 3v4h-7" /><circle cx="7" cy="17" r="1.8" /><circle cx="17" cy="17" r="1.8" /></>,
    return: <><path d="M20 12a8 8 0 1 1-3-6.2" /><path d="M20 4v5h-5" /></>,
    shield: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></>,
    headset: <><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="14" width="4" height="6" rx="1" /><rect x="17" y="14" width="4" height="6" rx="1" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="1" /><path d="m3 7 9 6 9-6" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
    hoodie: <path d="M8 4 4 6l-1.5 5 3 1.2L7 9v11h10V9l1.5 3.2 3-1.2L20 6l-4-2c-1 2-7 2-8 0Z" />,
    tee: <path d="M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3c-1 2-7 2-8 0Z" />,
    pants: <path d="M7 3h10l1 18h-4l-2-10-2 10H6L7 3Z" />,
    jacket: <path d="M8 3 4 6v15h6V8l2 3 2-3v13h6V6l-4-3-4 4-4-4Z" />,
    cap: <><path d="M4 16c0-6 4-9 8-9s8 3 8 9" /><path d="M3 16h18l-1 2H5z" /></>,
    chev: <path d="m6 9 6 6 6-6" />,
    arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
  };
  return <svg {...p}>{d[name]}</svg>;
}

function Storefront({ onOpenAdmin }) {
  
const [products, setProducts] = useState([]);
const [productsLoading, setProductsLoading] = useState(true);
const [productsError, setProductsError] = useState('');

useEffect(() => {
  let cancelled = false;

  async function loadProducts() {
    try {
      const response = await fetch('/api/products.php');
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to load products.');
      }

      if (!cancelled) {
        setProducts(data.products);
        setProductsError('');
      }
    } catch (error) {
      console.error('URBANX products API error:', error);

      if (!cancelled) {
        setProductsError('Could not load products. Please try again.');
      }
    } finally {
      if (!cancelled) {
        setProductsLoading(false);
      }
    }
  }

  loadProducts();

  return () => {
    cancelled = true;
  };
}, []);

  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  
  const [checkoutOpen, setCheckoutOpen] = useState(false);
const [checkoutLoading, setCheckoutLoading] = useState(false);
const [checkoutError, setCheckoutError] = useState('');
const [orderConfirmation, setOrderConfirmation] = useState(null);

const [checkoutForm, setCheckoutForm] = useState({
  customer_name: '',
  customer_email: '',
  customer_phone: '',
  delivery_address: '',
  delivery_city: '',
  delivery_country: 'Ghana',
});
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailQuantity, setDetailQuantity] = useState(1);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [wish, setWish] = useState([]);

  const addToCart = (product) => {
  setCart((currentCart) => {
    const existing = currentCart.find(
      (item) => String(item.id) === String(product.id)
    );

    if (existing) {
      return currentCart.map((item) =>
        String(item.id) === String(product.id)
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    }

    return [...currentCart, { ...product, quantity: 1 }];
  });
};


const handleCheckoutChange = (event) => {
  const { name, value } = event.target;

  setCheckoutForm((current) => ({
    ...current,
    [name]: value,
  }));
};

const submitCheckout = async (event) => {
  event.preventDefault();
  setCheckoutError('');
  setCheckoutLoading(true);

  try {
    if (cart.length === 0) {
      throw new Error('Your bag is empty.');
    }

    const response = await fetch('/api/checkout.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...checkoutForm,
        items: cart.map((item) => ({
          product_id: Number(item.id),
          quantity: Number(item.quantity),
        })),
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Could not place your order.');
    }

    setOrderConfirmation(data.order);
    setCart([]);
    setCheckoutOpen(false);
  } catch (error) {
    setCheckoutError(
      error.message || 'Something went wrong. Please try again.'
    );
  } finally {
    setCheckoutLoading(false);
  }
};


  
const q = (search || filter).trim().toLowerCase();

const shown = products
  .filter((p) => {
    const searchableText = [
      p.name,
      p.brand,
      p.category,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return searchableText.includes(q);
  })
  .slice(0, 12);

 
const price = (v, currency = 'GHS') =>
  new Intl.NumberFormat('en-GH', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(v));

const cartCount = cart.reduce(
  (total, item) => total + item.quantity,
  0
);

const cartTotal = cart.reduce(
  (total, item) =>
    total + Number(item.price) * item.quantity,
  0
);

  const go = (key = '') => {
    setFilter(key);
    setSearch('');
    document.getElementById('new-arrivals')?.scrollIntoView({ behavior: 'smooth' });
  };

  const openProduct = (product) => {
    const productKey = encodeURIComponent(String(product.slug || product.id));
    window.history.pushState(
      { urbanxProduct: true },
      '',
      `#product/${productKey}`
    );
    setSelectedProduct(product);
    setDetailQuantity(1);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeProduct = () => {
    if (window.history.state?.urbanxProduct) {
      window.history.back();
      return;
    }

    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    setSelectedProduct(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const syncProductFromLocation = () => {
      const routeKey = window.location.hash.startsWith('#product/')
        ? window.location.hash.slice('#product/'.length)
        : '';

      if (!routeKey) {
        setSelectedProduct(null);
        return;
      }

      const product = products.find(
        (item) => encodeURIComponent(String(item.slug || item.id)) === routeKey
      );
      setSelectedProduct(product || null);
    };

    window.addEventListener('popstate', syncProductFromLocation);
    window.addEventListener('hashchange', syncProductFromLocation);
    syncProductFromLocation();

    return () => {
      window.removeEventListener('popstate', syncProductFromLocation);
      window.removeEventListener('hashchange', syncProductFromLocation);
    };
  }, [products]);

  return (
    <div className="ux-page">
      <div className="ux-topbar">
        <span><Icon name="truck" size={14} /> FREE SHIPPING ON ORDERS OVER $100</span>
        <span className="ux-promo">10% OFF YOUR FIRST ORDER | CODE: <b>STREET10</b></span>
        <span className="ux-toplinks"><a href="#help">HELP &amp; SUPPORT</a><a href="#track">TRACK ORDER</a></span>
      </div>

      <header className="ux-header">
        <a className="ux-logo" href="#home">URBANX</a>
        <nav className="ux-nav">
          <a className="active" href="#home">HOME</a>
          <a href="#categories">SHOP <Icon name="chev" size={12} /></a>
          <a href="#new-arrivals" onClick={() => go()}>NEW ARRIVALS</a>
          <a href="#categories">COLLECTIONS</a>
          <a href="#new-arrivals">SALE</a>
          <a href="#footer">ABOUT US</a>
        </nav>
        <div className="ux-actions">
          <button aria-label="Search" onClick={() => setSearchOpen(!searchOpen)}><Icon name="search" /></button>
          {onOpenAdmin && (
            <button
              aria-label="Open admin dashboard"
              title="Admin dashboard"
              onClick={onOpenAdmin}
            >
              ADMIN
            </button>
          )}
         <button
  aria-label="Open shopping bag"
  onClick={() => {
    setCheckoutNotice(false);
    setCartOpen(true);
  }}
>
  <Icon name="bag" />
  <span className="ux-badge">{cartCount}</span>
</button>
        </div>
      </header>


{cartOpen && (
  <div
    className="ux-cart-overlay"
    onClick={() => {
      setCartOpen(false);
      setCheckoutOpen(false);
      setCheckoutError('');
    }}
  >
    <aside
      className="ux-cart-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="ux-cart-header">
        <h2>{orderConfirmation ? 'ORDER CONFIRMED' : `YOUR BAG (${cartCount})`}</h2>
        <button
          aria-label="Close shopping bag"
          onClick={() => {
            setCartOpen(false);
            setCheckoutOpen(false);
            setCheckoutError('');
            setOrderConfirmation(null);
          }}
        >
          ✕
        </button>
      </div>

      {orderConfirmation ? (
        <div className="ux-cart-footer">
          <h3>THANK YOU FOR YOUR ORDER!</h3>
          <p>Your order has been created successfully.</p>
          <p>
            Order number:{' '}
            <strong>
              {orderConfirmation.order_number || orderConfirmation.id}
            </strong>
          </p>
          <p>Payment is still required to complete your purchase.</p>
          <button
            className="ux-btn lime"
            onClick={() => {
              setOrderConfirmation(null);
              setCartOpen(false);
            }}
          >
            CONTINUE SHOPPING
          </button>
        </div>
      ) : cart.length === 0 ? (
        <p className="ux-note">Your bag is empty.</p>
      ) : (
        <>
          <div className="ux-cart-items">
            {cart.map((item) => (
              <article className="ux-cart-item" key={item.id}>
                <img src={item.image_url} alt={item.name} />

                <div className="ux-cart-details">
                  <h3>{item.name}</h3>
                  <p>{price(item.price, item.currency || 'GHS')}</p>

                  <div className="ux-cart-quantity">
                    <button
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() =>
                        setCart((current) =>
                          current.flatMap((product) => {
                            if (product.id !== item.id) return [product];

                            return product.quantity > 1
                              ? [{ ...product, quantity: product.quantity - 1 }]
                              : [];
                          })
                        )
                      }
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => addToCart(item)}
                    >
                      +
                    </button>
                  </div>

                  <button
                    className="ux-cart-remove"
                    onClick={() =>
                      setCart((current) =>
                        current.filter((product) => product.id !== item.id)
                      )
                    }
                  >
                    REMOVE
                  </button>
                </div>

                <strong>
                  {price(
                    Number(item.price) * item.quantity,
                    item.currency || 'GHS'
                  )}
                </strong>
              </article>
            ))}
          </div>

          {checkoutOpen && (
            <form className="ux-checkout-form" onSubmit={submitCheckout}>
              <div className="ux-checkout-heading">
                <h3>DELIVERY DETAILS</h3>
                <p>Where should we send your order?</p>
              </div>

              {checkoutError && (
                <p role="alert" className="ux-checkout-notice">
                  {checkoutError}
                </p>
              )}

              <label className="ux-checkout-field">
                Full name
                <input
                  name="customer_name"
                  value={checkoutForm.customer_name}
                  onChange={handleCheckoutChange}
                  autoComplete="name"
                  required
                />
              </label>

              <label className="ux-checkout-field">
                Email address
                <input
                  name="customer_email"
                  type="email"
                  value={checkoutForm.customer_email}
                  onChange={handleCheckoutChange}
                  autoComplete="email"
                  required
                />
              </label>

              <label className="ux-checkout-field ux-checkout-field-full">
                Phone number
                <input
                  name="customer_phone"
                  type="tel"
                  value={checkoutForm.customer_phone}
                  onChange={handleCheckoutChange}
                  autoComplete="tel"
                  required
                />
              </label>

              <label className="ux-checkout-field ux-checkout-field-full">
                Delivery address
                <textarea
                  name="delivery_address"
                  value={checkoutForm.delivery_address}
                  onChange={handleCheckoutChange}
                  autoComplete="street-address"
                  required
                />
              </label>

              <label className="ux-checkout-field">
                City
                <input
                  name="delivery_city"
                  value={checkoutForm.delivery_city}
                  onChange={handleCheckoutChange}
                  autoComplete="address-level2"
                  required
                />
              </label>

              <label className="ux-checkout-field">
                Country
                <input
                  name="delivery_country"
                  value={checkoutForm.delivery_country}
                  onChange={handleCheckoutChange}
                  autoComplete="country-name"
                  required
                />
              </label>

              <button
                className="ux-btn lime"
                type="submit"
                disabled={checkoutLoading}
              >
                {checkoutLoading ? 'PLACING ORDER...' : 'PLACE ORDER'}
              </button>

              <button
                className="ux-btn ghost"
                type="button"
                onClick={() => {
                  setCheckoutOpen(false);
                  setCheckoutError('');
                }}
              >
                BACK TO BAG
              </button>
            </form>
          )}

          {!checkoutOpen && (
            <div className="ux-cart-footer">
              <div className="ux-cart-subtotal">
                <span>Subtotal</span>
                <strong>{price(cartTotal)}</strong>
              </div>

              <p>Shipping and any applicable taxes are calculated at checkout.</p>

              <button
                className="ux-btn lime"
                onClick={() => {
                  setCheckoutError('');
                  setCheckoutOpen(true);
                }}
              >
                PROCEED TO CHECKOUT
              </button>
            </div>
          )}
        </>
      )}
    </aside>
  </div>
)}

      
{searchOpen && (
  <div className="ux-searchbar">
    <input
      autoFocus
      type="search"
      placeholder="Search products..."
      value={search}
      onChange={(e) => {
        setSearch(e.target.value);
        setFilter('');
      }}
    />

    {search && (
      <button
        type="button"
        onClick={() => setSearch('')}
      >
        CLEAR
      </button>
    )}

    <button
      type="button"
      onClick={() => {
        setSearch('');
        setSearchOpen(false);
      }}
    >
      CLOSE
    </button>
  </div>
)}


      <main>
        {selectedProduct ? (
          <section className="ux-product-detail">
            <button className="ux-detail-back" onClick={closeProduct}>
              ← BACK TO SHOP
            </button>
            <div className="ux-detail-layout">
              <div className="ux-detail-image">
                <img src={selectedProduct.image_url} alt={selectedProduct.name} />
              </div>
              <div className="ux-detail-info">
                <p className="ux-detail-category">
                  {selectedProduct.category || 'URBANX COLLECTION'}
                </p>
                <h1>{selectedProduct.name}</h1>
                {selectedProduct.brand && (
                  <p className="ux-detail-brand">{selectedProduct.brand}</p>
                )}
                <p className="ux-detail-price">
                  {price(selectedProduct.price, selectedProduct.currency || 'GHS')}
                </p>
                {selectedProduct.description ? (
                  <p className="ux-detail-description">{selectedProduct.description}</p>
                ) : (
                  <p className="ux-detail-description">
                    Product details are not available yet.
                  </p>
                )}
                {selectedProduct.stock_quantity !== undefined &&
                  selectedProduct.stock_quantity !== null && (
                    <p className="ux-detail-stock">
                      {Number(selectedProduct.stock_quantity) > 0
                        ? `${selectedProduct.stock_quantity} in stock`
                        : 'Currently out of stock'}
                    </p>
                  )}
                <div className="ux-detail-actions">
                  <div className="ux-detail-quantity" aria-label="Product quantity">
                    <button
                      aria-label="Decrease quantity"
                      onClick={() => setDetailQuantity((quantity) => Math.max(1, quantity - 1))}
                    >
                      −
                    </button>
                    <span>{detailQuantity}</span>
                    <button
                      aria-label="Increase quantity"
                      onClick={() => setDetailQuantity((quantity) => {
                        const stock = Number(selectedProduct.stock_quantity);
                        return selectedProduct.stock_quantity != null && Number.isFinite(stock)
                          ? Math.min(stock, quantity + 1)
                          : quantity + 1;
                      })}
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="ux-btn lime ux-detail-add"
                    disabled={selectedProduct.stock_quantity != null &&
                      Number(selectedProduct.stock_quantity) <= 0}
                    onClick={() => {
                      for (let count = 0; count < detailQuantity; count += 1) {
                        addToCart(selectedProduct);
                      }
                      setCartOpen(true);
                    }}
                  >
                    ADD TO BAG
                  </button>
                  <button
                    className={`ux-detail-wish ${wish.includes(selectedProduct.id) ? 'on' : ''}`}
                    aria-label="Toggle wishlist"
                    onClick={() => setWish((current) => (
                      current.includes(selectedProduct.id)
                        ? current.filter((id) => id !== selectedProduct.id)
                        : [...current, selectedProduct.id]
                    ))}
                  >
                    <Icon name="heart" />
                  </button>
                </div>
                <div className="ux-detail-policies">
                  <p><Icon name="truck" size={18} /> Free shipping on orders over $100</p>
                  <p><Icon name="return" size={18} /> Easy 30-day returns</p>
                  <p><Icon name="shield" size={18} /> Secure checkout</p>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <>
        <section className="ux-hero" id="home">
          <img src={HERO} alt="URBANX streetwear" />
          <div className="ux-hero-copy">
            <p className="ux-kicker">NEW COLLECTION</p>
            <h1>BUILT DIFFERENT.<br />MADE TO <em>STAND OUT.</em></h1>
            <p>Premium streetwear for those<br />who set their own rules.</p>
            <div className="ux-hero-btns">
              <button className="ux-btn lime" onClick={() => go()}>SHOP NOW</button>
              <button className="ux-btn ghost" onClick={() => go()}>EXPLORE COLLECTION</button>
            </div>
          </div>
        </section>

        <section className="ux-features">
          {FEATURES.map(([i, t, s]) => (
            <div key={t}><Icon name={i} size={30} /><span><b>{t}</b><small>{s}</small></span></div>
          ))}
        </section>

        <section className="ux-section" id="categories">
          <h2 className="ux-center">SHOP BY CATEGORY</h2>
          <div className="ux-cats">
            {CATEGORIES.map((c) => (
              <button key={c.label} className="ux-cat" onClick={() => go(c.key)}>
                <img src={c.img} alt={c.label} loading="lazy" />
                <span className="ux-cat-body">
                  <Icon name={c.icon} size={26} />
                  <b>{c.label}</b>
                  <u>SHOP NOW</u>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="ux-section" id="new-arrivals">
          <div className="ux-row">
            <h2>NEW ARRIVALS{filter ? ` · ${filter.toUpperCase()}` : ''}</h2>
            <button className="ux-viewall" onClick={() => { setFilter(''); setSearch(''); }}>
              VIEW ALL <Icon name="arrow" size={16} />
            </button>
          </div>
        {productsLoading ? (
          <p className="ux-note">Loading URBANX products...</p>
        ) : productsError ? (
          <p className="ux-note">{productsError}</p>
        ) : (
          <>
            <div className="ux-grid">
              {shown.map((p) => (
                <article
                  className="ux-card"
                  key={p.id}
                  role="link"
                  tabIndex={0}
                  aria-label={`View ${p.name} details`}
                  onClick={() => openProduct(p)}
                  onKeyDown={(event) => {
                    if (event.target !== event.currentTarget) return;
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      openProduct(p);
                    }
                  }}
                >
                  <div className="ux-card-img">
                    <img src={p.image_url} alt={p.name} loading="lazy" />
                    <button
                      className={`ux-heart ${wish.includes(p.id) ? 'on' : ''}`}
                      aria-label="Wishlist"
                      onClick={(event) => {
                        event.stopPropagation();
                        setWish((w) => w.includes(p.id) ? w.filter((x) => x !== p.id) : [...w, p.id]);
                      }}
                    ><Icon name="heart" size={16} /></button>
                    <button className="ux-add" onClick={(event) => {
                      event.stopPropagation();
                      addToCart(p);
                      setCartOpen(true);
                    }}>
  + ADD TO BAG
</button>
                  </div>
                  <h3>{p.name}</h3>
                  <p>{price(p.price, p.currency || 'GHS')}</p>
                  <div className="ux-dots"><i style={{ background: '#111' }} /><i style={{ background: '#888' }} /></div>
                </article>
              ))}
            </div>
            {shown.length === 0 && <p className="ux-note">No matching products.</p>}
          </>
        )}
        </section>

        <section className="ux-promos">
          <div className="ux-promo-card dark">
            <img src="/images/promo-movement.jpg" alt="" />
            <div>
              <small>JOIN THE MOVEMENT</small>
              <h3>BE PART OF<br />SOMETHING REAL.</h3>
              <button className="ux-btn lime" onClick={() => go()}>SHOP NOW</button>
            </div>
          </div>
          <div className="ux-promo-card light">
            <img src="/images/category-hoodies.jpg" alt="" />
            <div>
              <small>LIMITED DROP</small>
              <h3>EXCLUSIVE STYLES.<br />LIMITED QUANTITIES.</h3>
              <button className="ux-btn ghost dk" onClick={() => go()}>SHOP NOW</button>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      <section className="ux-news">
        <div className="ux-news-l">
          <Icon name="mail" size={30} />
          <span><b>STAY IN THE LOOP</b><small>New drops, exclusive offers, and more.</small></span>
        </div>
        {subscribed ? <p className="ux-thanks">Thanks for subscribing!</p> : (
          <form onSubmit={(e) => { e.preventDefault(); setSubscribed(true); setEmail(''); }}>
            <input type="email" required placeholder="Enter your email address"
              value={email} onChange={(e) => setEmail(e.target.value)} />
            <button className="ux-btn lime" type="submit">SUBSCRIBE</button>
          </form>
        )}
      </section>

      <footer className="ux-footer" id="footer">
        <div className="ux-foot-grid">
          <div className="ux-foot-brand">
            <a className="ux-logo" href="#home">URBANX</a>
            <p>Streetwear made for the bold.<br />Designed to break the norm.<br />Worn worldwide.</p>
            <div className="ux-social"><span>IG</span><span>TT</span><span>YT</span><span>X</span></div>
          </div>
          {Object.entries(FOOTER).map(([h, links]) => (
            <div key={h}><h4>{h}</h4>{links.map((l) => <a key={l} href="#new-arrivals">{l}</a>)}</div>
          ))}
          <div className="ux-watermark">URBANX</div>
        </div>
        <div className="ux-foot-bottom">
          <span>© 2024 URBANX. All rights reserved.</span>
          <span className="ux-pay">
            <em>🌐 EN / USD</em><b>VISA</b><b className="mc">●●</b><b>PayPal</b><b>Pay</b>
          </span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [adminView, setAdminView] = useState('dashboard');
  const [authStatus, setAuthStatus] = useState('checking');
  const [authError, setAuthError] = useState('');

  async function restoreSession() {
    try {
      const response = await fetch('/api/profile.php', {
        credentials: 'include',
      });
      const data = await response.json();

      if (response.status === 401) {
        setUser(null);
        setAdminView('dashboard');
        setAuthError('');
        setAuthStatus('signed-out');
        return;
      }

      if (!response.ok || !data.success || !data.user) {
        throw new Error(data.message || 'Could not verify your sign-in.');
      }

      setUser(data.user);
      setAuthError('');
      setAuthStatus('signed-in');
    } catch (error) {
      console.error('APRO session restore error:', error);
      setAuthError(error.message || 'Could not verify your sign-in.');
      setAuthStatus('error');
    }
  }

  useEffect(() => {
    let cancelled = false;

    fetch('/api/profile.php', { credentials: 'include' })
      .then(async (response) => ({
        response,
        data: await response.json(),
      }))
      .then(({ response, data }) => {
        if (cancelled) return;

        if (response.status === 401) {
          setUser(null);
          setAuthStatus('signed-out');
          return;
        }

        if (!response.ok || !data.success || !data.user) {
          throw new Error(data.message || 'Could not verify your sign-in.');
        }

        setUser(data.user);
        setAuthStatus('signed-in');
      })
      .catch((error) => {
        if (cancelled) return;

        console.error('APRO session restore error:', error);
        setAuthError(error.message || 'Could not verify your sign-in.');
        setAuthStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function signOut() {
    try {
      const response = await fetch('/api/logout.php', {
        method: 'POST',
        credentials: 'include',
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Could not sign you out.');
      }

      setUser(null);
      setAuthError('');
      setAuthStatus('signed-out');
    } catch (error) {
      console.error('APRO sign out error:', error);
      setAuthError(error.message || 'Could not sign you out.');
      setAuthStatus('error');
    }
  }

  if (authStatus === 'checking') {
    return (
      <main className="apro-auth-status" aria-live="polite">
        <span className="apro-auth-spinner" />
        <p>Checking your sign-in…</p>
      </main>
    );
  }

  if (authStatus === 'error') {
    return (
      <main className="apro-auth-status" role="alert">
        <h1>We couldn’t verify your sign-in</h1>
        <p>{authError}</p>
        <button
          className="apro-primary"
          onClick={() => {
            setAuthStatus('checking');
            setAuthError('');
            restoreSession();
          }}
        >
          Try again
        </button>
        <button
          className="apro-secondary"
          onClick={() => {
            setUser(null);
            setAuthError('');
            setAuthStatus('signed-out');
          }}
        >
          Continue to sign in
        </button>
      </main>
    );
  }

  if (authStatus === 'signed-out') {
    return <Login onAuthenticated={(authenticatedUser) => {
      setUser(authenticatedUser);
      setAuthStatus('signed-in');
    }} />;
  }

   if (user?.role === 'admin') {
    if (adminView === 'dashboard') {
      return (
        <AdminDashboard
          initialUser={user}
          onSignOut={signOut}
          onOpenStorefront={() => setAdminView('storefront')}
        />
      );
    }

    return (
      <Storefront onOpenAdmin={() => setAdminView('dashboard')} />
    );
  }

  if (user?.role === 'manager') {
    return (
      <ManagerDashboard
        initialUser={user}
        onSignOut={signOut}
      />
    );
  }

  if (user?.role === 'auditor') {
    return (
      <AuditorDashboard
        initialUser={user}
        onSignOut={signOut}
      />
    );
  }

  return <Storefront />;
}