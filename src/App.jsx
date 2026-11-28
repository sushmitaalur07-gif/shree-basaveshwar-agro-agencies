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
  Seeds:
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=700',

  Fertilizers:
    'https://images.unsplash.com/photo-1589923188900-85dae523342b?w=700',

  Insecticides:
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=700',

  Fungicides:
    'https://images.unsplash.com/photo-1497250681960-ef046c08a56e?w=700',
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
    image: '/images/shop.jpg',
  },
  {
    title: 'Inside Our Shop',
    image: '/images/inside-shop.png',
  },
  {
    title: 'Our Shop Products',
    image: '/images/shop.png',
  },
  {
    title: 'Fertilizers for Healthy Crops',
    image: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?w=900',
  },
  {
    title: 'Quality Seeds for Better Harvests',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900',
  },
  {
    title: 'Crop Care and Plant Protection',
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=900',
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

  const total = cart.reduce(
    (sum, item) => sum + Number(item.selling_price || 0) * item.quantity,
    0
  );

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

  setSavingBill(true);

  const { data, error } = await supabase.rpc(
    'create_agency_sale_admin',
    {
      p_customer_name: customerName.trim(),
      p_customer_phone: customerPhone.trim(),
      p_discount: 0,
      p_tax: 0,
      p_payment_method: 'Cash',
      p_items: cart.map((item) => ({
        product_id: item.id,
        quantity: item.quantity,
      })),
    }
  );

  setSavingBill(false);

  if (error) {
    alert('Unable to save bill: ' + error.message);
    return;
  }

  setSavedInvoice(data.invoice_no);

  alert('Bill saved successfully! Invoice: ' + data.invoice_no);

  const { data: updatedProducts, error: refreshError } = await supabase
  .from('products')
  .select('*')
  .eq('is_active', true)
  .order('name', { ascending: true });

if (!refreshError) {
  setProducts(updatedProducts || []);
}
  window.print();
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
                      src={
                        product.image_url ||
                        (product.category?.toLowerCase() === 'seeds'
                          ? 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600'
                          : product.category?.toLowerCase() === 'fertilizers'
                            ? 'https://images.unsplash.com/photo-1589923188900-85dae523342b?w=600'
                            : product.category?.toLowerCase() === 'insecticides'
                              ? 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600'
                              : 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600')
                      }
                      alt={product.name}
                      onError={(event) => {
                        event.currentTarget.src =
                          'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600';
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
              src="/images/inside-shop.png"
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
              Add products and prepare a printable bill.
            </span>
          </div>

          <div className="billing-container">
            <div className="customer-details">
              <h3>Customer Details</h3>

              <input
                type="text"
                placeholder="Customer name"
                value={customerName}
                onChange={(event) =>
                  setCustomerName(event.target.value)
                }
              />

              <input
                type="tel"
                placeholder="Customer phone number"
                value={customerPhone}
                onChange={(event) =>
                  setCustomerPhone(event.target.value)
                }
              />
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
                  Customer: {customerName || '________________'}
                </p>
                <p>
                  Phone: {customerPhone || '________________'}
                </p>
                  <p>Date: {new Date().toLocaleDateString('en-IN')}</p>
              </div>

              {cart.length === 0 ? (
                <p className="status-message">
                  No products added yet. Add products from the
                  Products section.
                </p>
              ) : (
                <div className="bill-table-wrapper">
                  <table className="bill-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Amount</th>
                        <th className="no-print">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {cart.map((item) => (
                        <tr key={item.id}>
                          <td>{item.name}</td>
                          <td>
                            ₹{Number(item.selling_price || 0).toFixed(2)}
                          </td>
                          <td>
                            <div className="quantity-controls">
                              <button
                                className="no-print"
                                onClick={() =>
                                  updateQuantity(item.id, -1)
                                }
                              >
                                −
                              </button>

                              {item.quantity}

                              <button
                                className="no-print"
                                onClick={() =>
                                  updateQuantity(item.id, 1)
                                }
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td>
                            ₹
                            {(
                              Number(item.selling_price || 0) *
                              item.quantity
                            ).toFixed(2)}
                          </td>
                          <td className="no-print">
                            <button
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

              <div className="bill-total">
                <h3>Total: ₹{total.toFixed(2)}</h3>
              </div>

              <div className="bill-actions no-print">
               <button
  className="primary-btn"
  onClick={printBill}
  disabled={savingBill || !!savedInvoice}
>
  {savingBill ? 'Saving Bill...' : savedInvoice ? 'Bill Saved' : 'Save & Print Bill'}
</button>
                <button
                  className="clear-btn"
                 onClick={() => {
  setCart([]);
  setSavedInvoice('');
}}
                >
                  Clear Bill
                </button>
              </div>
            </div>
          </div>

          <p className="billing-note">
            Note: Bills are saved in Supabase after admin login, and product stock
            is automatically updated when a sale is successful.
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

