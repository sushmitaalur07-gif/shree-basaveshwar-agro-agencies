import ResetPassword from './ResetPassword';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import AdminLogin from './AdminLogin';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabase';
import './App.css';

const SHOP = {
  name: 'Shree Basaveshwar Agro Agencies',
  address: 'Mannur Village, Afzalpur Taluk, Kalaburagi, Karnataka - 585217',
  phone: '9731532572',
  whatsapp: 'https://wa.me/919731532572',
};

const categories = [
  'All Products',
  'Fertilizers',
  'Seeds',
  'Insecticides',
  'Fungicides',
];

const PRODUCT_IMAGES = {
  Fertilizers:
    'https://www.churiwaltechnopack.in/database_images/products/63013fdd201b41.jpg',

  Seeds:
    'https://cdn.shopify.com/s/files/1/0722/2059/files/fb-madhav-f1-tomato-seeds-round-red-file-9541.png?v=1737442999',

  Insecticides:
    'https://image.made-in-china.com/229f0j00GQSfLnPrqlUc/diazinon-mp4.webp',

  Fungicides:
    'https://hiraagroindustries.com/assets/images/products/fungi-shield.jpg',
};

function getProductImage(product) {
  const category = product.category?.trim().toLowerCase();

  if (product.image_url) {
    return product.image_url;
  }

  if (category === 'seeds') return PRODUCT_IMAGES.Seeds;
  if (category === 'fertilizers') return PRODUCT_IMAGES.Fertilizers;
  if (category === 'insecticides') return PRODUCT_IMAGES.Insecticides;
  if (category === 'fungicides') return PRODUCT_IMAGES.Fungicides;

  return PRODUCT_IMAGES.Seeds;
}



const gallery = [
  {
    title: 'Our Agro Agency',
    image: '/images/shop.png',
  },
  {
    title: 'Fertilizer Products',
    image: PRODUCT_IMAGES.Fertilizers,
  },
  {
    title: 'Quality Seeds',
    image: PRODUCT_IMAGES.Seeds,
  },
  {
    title: 'Insecticides',
    image: PRODUCT_IMAGES.Insecticides,
  },
  {
    title: 'Fungicides',
    image: PRODUCT_IMAGES.Fungicides,
  },
];

function ShopHome() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productError, setProductError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All Products');
  const [cart, setCart] = useState([]);
 const [customerName, setCustomerName] = useState('');
const [customerPhone, setCustomerPhone] = useState('');
const [discount, setDiscount] = useState(0);
const [paymentMethod, setPaymentMethod] = useState('Cash');
  useEffect(() => {
    async function loadProducts() {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('is_active', true)
          .order('name', { ascending: true });

        if (error) throw error;

        setProducts(data || []);
        setProductError('');
      } catch (error) {
        console.error('Product loading error:', error);
        setProductError(
          'Unable to load products. Please check your Supabase connection and product table settings.'
        );
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name?.toLowerCase().includes(search.toLowerCase()) ||
        product.brand?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === 'All Products' ||
        product.category?.toLowerCase() === category.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  function addToCart(product) {
    setCart((currentCart) => {
      const existing = currentCart.find(
        (item) => item.id === product.id
      );

      if (existing) {
        return currentCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentCart, { ...product, quantity: 1 }];
    });
  }

  function updateQuantity(id, amount) {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(id) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.id !== id)
    );
  }

  const subtotal = cart.reduce(
  (sum, item) =>
    sum + Number(item.selling_price || 0) * item.quantity,
  0
);

const discountAmount = Math.min(
  subtotal,
  Math.max(0, Number(discount) || 0)
);

const total = subtotal - discountAmount;

const [savingBill, setSavingBill] = useState(false);
const [savedInvoice, setSavedInvoice] = useState('');

async function printBill() {
  if (cart.length === 0) {
    alert('Please add products to the bill first.');
    return;
  }

  if (!customerName.trim()) {
    alert('Please enter customer name.');
    return;
  }

  if (Number(discount) < 0) {
    alert('Discount cannot be negative.');
    return;
  }
const { data: { session } } = await supabase.auth.getSession();

console.log('Billing session:', session?.user?.id);
  setSavingBill(true);

  try {
    const { data, error } = await supabase.rpc(
      'create_agency_sale_admin',
      {
        p_customer_name: customerName.trim(),
        p_customer_phone: customerPhone.trim(),
        p_discount: discountAmount,
        p_tax: 0,
        p_payment_method: paymentMethod,
        p_items: cart.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
      }
    );

    if (error) throw error;

    setSavedInvoice(data.invoice_no);

    alert('Bill saved successfully! Invoice: ' + data.invoice_no);

    const { data: updatedProducts, error: refreshError } =
      await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('name', { ascending: true });

    if (!refreshError) {
      setProducts(updatedProducts || []);
    }

    window.print();
  } catch (error) {
    alert('Unable to save bill: ' + error.message);
  } finally {
    setSavingBill(false);
  }
}
  return (
    <div className="website">
      <header className="navbar">
        <a href="#home" className="logo">
          🌱 Shree Basaveshwar Agro Agencies
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#products">Products</a>
          <a href="#about">About</a>
          <a href="#gallery">Gallery</a>
          <a href="#billing">Billing</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="hero-tag">🌾 Your Farming Partner</p>

            <h1>
              Welcome to <br />
              <span>Shree Basaveshwar Agro Agencies</span>
            </h1>

            <p>
              Your Trusted Partner for Better Farming.
              Quality agricultural products for healthier crops
              and better harvests.
            </p>

            <div className="hero-buttons">
              <a href="#products" className="primary-btn">
                Explore Products
              </a>

              <a
                href={SHOP.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="secondary-btn"
              >
                Contact on WhatsApp
              </a>
            </div>
          </div>

          <div className="hero-image">
            <img
              src="/images/shop.jpg"
              alt="Shree Basaveshwar Agro Agencies shop"
              onError={(event) => {
                event.currentTarget.src =
                  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1000';
              }}
            />
          </div>
        </section>

        <section className="features">
          <div>
            <span>🌱</span>
            <h3>Quality Products</h3>
            <p>Products for your agricultural needs.</p>
          </div>

          <div>
            <span>🌾</span>
            <h3>Farming Support</h3>
            <p>Helping farmers grow better crops.</p>
          </div>

          <div>
            <span>🤝</span>
            <h3>Trusted Service</h3>
            <p>Committed to serving our farmers.</p>
          </div>
        </section>

        <section className="products-section" id="products">
          <div className="section-heading">
            <p>OUR COLLECTION</p>
            <h2>Our Agricultural Products</h2>
            <span>
              Explore products available at our agro agency.
            </span>
          </div>

          <div className="product-controls">
            <input
              type="search"
              placeholder="Search products or brands..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <div className="category-buttons">
              {categories.map((item) => (
                <button
                  key={item}
                  className={category === item ? 'active' : ''}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="status-message">Loading products...</p>
          ) : productError ? (
            <p className="status-message error-message">
              {productError}
            </p>
          ) : filteredProducts.length === 0 ? (
            <p className="status-message">
              No products found. Try another search or category.
            </p>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <article className="product-card" key={product.id}>
                  <div className="product-image">
                    <img
  src={getProductImage(product)}
  alt={product.name}
  loading="lazy"
  onError={(event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = PRODUCT_IMAGES.Seeds;
  }}
/>
                  </div>

                  <div className="product-info">
                    <span className="product-category">
                      {product.category || 'Agricultural Product'}
                    </span>

                    <h3>{product.name}</h3>

                    {product.brand && (
                      <p>Brand: {product.brand}</p>
                    )}

                    <p>
                      Unit: {product.unit || 'Piece'}
                    </p>

                    <h3 className="product-price">
                      ₹{Number(product.selling_price || 0).toFixed(2)}
                    </h3>

                    <p>
                      Stock: {product.stock_quantity ?? 'Not available'}
                    </p>

                    <button
                      className="add-btn"
                      onClick={() => addToCart(product)}
                    >
                      + Add to Bill
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="about-section" id="about">
          <div className="about-image">
            <img
              src="/images/shop.png"
              alt="Inside Shree Basaveshwar Agro Agencies"
              onError={(event) => {
                event.currentTarget.src =
                  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900';
              }}
            />
          </div>

          <div className="about-content">
            <p>ABOUT OUR SHOP</p>
            <h2>Supporting Farmers, Growing Together</h2>

            <p>
              Welcome to Shree Basaveshwar Agro Agencies.
              We aim to support farmers by providing agricultural
              products such as fertilizers, seeds, insecticides
              and fungicides.
            </p>

            <p>
              Our goal is to help farmers access the products
              they need for better farming and healthier crops.
            </p>

            <a href="#contact" className="primary-btn">
              Contact Us
            </a>
          </div>
        </section>

        <section className="gallery-section" id="gallery">
          <div className="section-heading">
            <p>OUR GALLERY</p>
            <h2>A Glimpse of Agriculture</h2>
            <span>Our shop and the world of farming.</span>
          </div>

          <div className="gallery-grid">
            {gallery.map((item) => (
              <div className="gallery-card" key={item.title}>
                <img src={item.image} alt={item.title} />
                <h3>{item.title}</h3>
              </div>
            ))}
          </div>
        </section>
  
        <section className="billing-section" id="billing">
          <div className="section-heading">
            <p>SHOP BILLING</p>
            <h2>Create Your Bill</h2>
            <span>
              Add products and prepare a printable customer invoice.
            </span>
          </div>

          <div className="billing-container">
            <div className="customer-details">
              <h3>Customer Details</h3>

              <label>
                Customer Name *
                <input
                  type="text"
                  placeholder="Enter customer name"
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                />
              </label>

              <label>
                Phone Number
                <input
                  type="tel"
                  placeholder="Enter customer phone number"
                  value={customerPhone}
                  onChange={(event) => setCustomerPhone(event.target.value)}
                />
              </label>

              <label>
                Discount Amount (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Enter discount"
                  value={discount}
                  onChange={(event) => setDiscount(event.target.value)}
                />
              </label>

              <label>
                Payment Method
                <select
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </label>
            </div>

            <div className="bill-content">
              <div className="bill-header">
                <h2>{SHOP.name}</h2>
                <p>{SHOP.address}</p>
                <p>Phone: {SHOP.phone}</p>
                <h3>Customer Bill</h3>
              </div>

              <div className="bill-customer">
                <p>
                  <strong>Invoice No:</strong>{' '}
                  {savedInvoice || 'Generated after saving'}
                </p>
                <p>
                  <strong>Date:</strong>{' '}
                  {new Date().toLocaleDateString('en-IN')}
                </p>
                <p>
                  <strong>Customer:</strong>{' '}
                  {customerName || '________________'}
                </p>
                <p>
                  <strong>Phone:</strong>{' '}
                  {customerPhone || '________________'}
                </p>
                <p>
                  <strong>Payment:</strong> {paymentMethod}
                </p>
              </div>

              {cart.length === 0 ? (
                <p className="status-message">
                  No products added yet. Add products from the Products section.
                </p>
              ) : (
                <div className="bill-table-wrapper">
                  <table className="bill-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Unit</th>
                        <th>Rate</th>
                        <th>Quantity</th>
                        <th>Amount</th>
                        <th className="no-print">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {cart.map((item) => (
                        <tr key={item.id}>
                          <td>{item.name}</td>
                          <td>{item.unit || 'Piece'}</td>
                          <td>
                            ₹{Number(item.selling_price || 0).toFixed(2)}
                          </td>
                          <td>
                            <div className="quantity-controls">
                              <button
                                type="button"
                                className="no-print"
                                onClick={() => updateQuantity(item.id, -1)}
                              >
                                −
                              </button>

                              <span>{item.quantity}</span>

                              <button
                                type="button"
                                className="no-print"
                                onClick={() => updateQuantity(item.id, 1)}
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td>
                            ₹{(
                              Number(item.selling_price || 0) * item.quantity
                            ).toFixed(2)}
                          </td>
                          <td className="no-print">
                            <button
                              type="button"
                              className="remove-btn"
                              onClick={() => removeFromCart(item.id)}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="bill-summary">
                <p>
                  <span>Subtotal</span>
                  <strong>₹{subtotal.toFixed(2)}</strong>
                </p>

                <p>
                  <span>Discount</span>
                  <strong>− ₹{discountAmount.toFixed(2)}</strong>
                </p>

                <div className="bill-total">
                  <h3>Grand Total: ₹{total.toFixed(2)}</h3>
                </div>
              </div>

              <p className="bill-thanks">
                Thank you for choosing Shree Basaveshwar Agro Agencies!
              </p>

              <div className="bill-actions no-print">
                <button
                  type="button"
                  className="primary-btn"
                  onClick={printBill}
                  disabled={savingBill || !!savedInvoice}
                >
                  {savingBill
                    ? 'Saving Bill...'
                    : savedInvoice
                      ? 'Bill Saved'
                      : 'Save & Print Bill'}
                </button>

                <button
                  type="button"
                  className="clear-btn"
                  onClick={() => {
                    setCart([]);
                    setSavedInvoice('');
                    setCustomerName('');
                    setCustomerPhone('');
                    setDiscount(0);
                    setPaymentMethod('Cash');
                  }}
                >
                  Clear Bill
                </button>
              </div>
            </div>
          </div>

          <p className="billing-note">
            Note: Bills are saved in Supabase after admin login, and product
            stock is automatically updated when a sale is successful.
          </p>
        </section>

        <section className="contact-section" id="contact">
          <div className="section-heading">
            <p>GET IN TOUCH</p>
            <h2>Visit Our Shop</h2>
            <span>We are happy to assist you.</span>
          </div>

          <div className="contact-container">
            <div className="contact-details">
              <div>
                <span>📍</span>
                <h3>Shop Location</h3>
                <p>{SHOP.address}</p>
              </div>

              <div>
                <span>📞</span>
                <h3>Phone Number</h3>
                <p>{SHOP.phone}</p>
                <a href={`tel:${SHOP.phone}`}>Call Us</a>
              </div>

              <div>
                <span>💬</span>
                <h3>WhatsApp</h3>
                <p>Contact us for product enquiries.</p>
                <a
                  href={SHOP.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                >
                  Chat on WhatsApp
                </a>
              </div>
            </div>

            <div className="map-container">
              <iframe
                title="Shop location map"
                src="https://www.google.com/maps?q=Mannur%20Village%2C%20Afzalpur%2C%20Kalaburagi%2C%20Karnataka&output=embed"
                width="100%"
                height="350"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <h2>🌱 {SHOP.name}</h2>
        <p>Your Trusted Partner for Better Farming.</p>
        <p>{SHOP.address}</p>
        <p>Phone: {SHOP.phone}</p>
        <p>© 2026 {SHOP.name}. All rights reserved.</p>
      </footer>
    </div>
  );
}


const ADMIN_USER_ID = '9fd7736b-f55d-4b9c-8461-c8f3a92fd5a0';

function AdminDashboard() {
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);

  const navigate = useNavigate();

  const emptyForm = {
    name: '',
    category: 'Fertilizers',
    brand: '',
    unit: 'Kg',
    selling_price: '',
    purchase_price: '',
    stock_quantity: '',
    low_stock_threshold: '5',
    is_active: true,
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    async function verifyAdmin() {
      const { data, error } = await supabase.auth.getUser();

      if (
        error ||
        !data.user ||
        data.user.id !== ADMIN_USER_ID
      ) {
        await supabase.auth.signOut();
        navigate('/admin-login', { replace: true });
        return;
      }

      setAuthorized(true);
      setChecking(false);
      loadProducts();
    }

    verifyAdmin();
  }, [navigate]);

  async function loadProducts() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      setError(error.message);
    } else {
      setProducts(data || []);
    }

    setLoading(false);
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    const productData = {
      ...form,
      selling_price: Number(form.selling_price),
      purchase_price: Number(form.purchase_price),
      stock_quantity: Number(form.stock_quantity),
      low_stock_threshold: Number(form.low_stock_threshold),
    };

    setLoading(true);

    const result = editingId
      ? await supabase
          .from('products')
          .update(productData)
          .eq('id', editingId)
      : await supabase
          .from('products')
          .insert([productData]);

    if (result.error) {
      setError(result.error.message);
      setLoading(false);
      return;
    }

    setMessage(editingId ? 'Product updated successfully!' : 'Product added successfully!');
    setForm(emptyForm);
    setEditingId(null);

    await loadProducts();
  }

  function editProduct(product) {
    setEditingId(product.id);

    setForm({
      name: product.name || '',
      category: product.category || 'Fertilizers',
      brand: product.brand || '',
      unit: product.unit || 'Kg',
      selling_price: String(product.selling_price ?? ''),
      purchase_price: String(product.purchase_price ?? ''),
      stock_quantity: String(product.stock_quantity ?? ''),
      low_stock_threshold: String(product.low_stock_threshold ?? 5),
      is_active: product.is_active ?? true,
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function deleteProduct(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmed) return;

    setError('');
    setMessage('');

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage('Product deleted successfully!');
    await loadProducts();
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setMessage('');
  }

  async function logout() {
    await supabase.auth.signOut();
    navigate('/admin-login', { replace: true });
  }

  const filteredProducts = products.filter((product) =>
    product.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (checking) {
    return <p style={{ padding: 30 }}>Checking admin access...</p>;
  }

  if (!authorized) return null;

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div>
          <h1>🌱 Admin Dashboard</h1>
          <p>Shree Basaveshwar Agro Agencies</p>
        </div>
        <button onClick={logout}>Logout</button>
      </header>

      <main className="admin-content">
        <h2>Product Management</h2>
        <p>Add, update and manage your shop products.</p>

        <form className="admin-product-form" onSubmit={handleSubmit}>
          <h3>{editingId ? 'Edit Product' : 'Add New Product'}</h3>

          <div className="admin-form-grid">
            <label>
              Product Name *
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Product name"
                required
              />
            </label>

            <label>
              Category *
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option>Fertilizers</option>
                <option>Seeds</option>
                <option>Insecticides</option>
                <option>Fungicides</option>
              </select>
            </label>

            <label>
              Brand
              <input
                name="brand"
                value={form.brand}
                onChange={handleChange}
                placeholder="Brand name"
              />
            </label>

            <label>
              Unit
              <select name="unit" value={form.unit} onChange={handleChange}>
                <option>Kg</option>
                <option>Gram</option>
                <option>Liter</option>
                <option>ML</option>
                <option>Packet</option>
                <option>Piece</option>
                <option>Bag</option>
                <option>Bottle</option>
              </select>
            </label>

            <label>
              Selling Price (₹) *
              <input
                type="number"
                name="selling_price"
                min="0"
                step="0.01"
                value={form.selling_price}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Purchase Price (₹) *
              <input
                type="number"
                name="purchase_price"
                min="0"
                step="0.01"
                value={form.purchase_price}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Stock Quantity *
              <input
                type="number"
                name="stock_quantity"
                min="0"
                step="0.01"
                value={form.stock_quantity}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Low Stock Alert Level
              <input
                type="number"
                name="low_stock_threshold"
                min="0"
                step="0.01"
                value={form.low_stock_threshold}
                onChange={handleChange}
                required
              />
            </label>
          </div>

          <label className="admin-active-option">
            <input
              type="checkbox"
              name="is_active"
              checked={form.is_active}
              onChange={handleChange}
            />
            Show this product on the public website
          </label>

          <div className="admin-form-actions">
            <button type="submit" disabled={loading}>
              {loading
                ? 'Please wait...'
                : editingId
                  ? 'Update Product'
                  : 'Add Product'}
            </button>

            {editingId && (
              <button type="button" onClick={cancelEdit}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        {error && <p className="admin-error">{error}</p>}
        {message && <p className="admin-success">{message}</p>}

        <div className="admin-products-heading">
          <h3>All Products ({products.length})</h3>

          <input
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading && <p>Loading products...</p>}

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Selling Price</th>
                <th>Purchase Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>₹{Number(product.selling_price).toFixed(2)}</td>
                  <td>₹{Number(product.purchase_price).toFixed(2)}</td>
                  <td>
                    {product.stock_quantity} {product.unit}
                  </td>
                  <td>
                    {product.is_active ? 'Active' : 'Hidden'}
                  </td>
                  <td>
                    <button onClick={() => editProduct(product)}>
                      Edit
                    </button>
                    <button
                      className="admin-delete-button"
                      onClick={() => deleteProduct(product.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {!loading && filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="7">No products found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/" element={<ShopHome />} />
      <Route path="/admin-login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

