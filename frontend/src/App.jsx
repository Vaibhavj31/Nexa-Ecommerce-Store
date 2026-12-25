
import { useEffect, useState } from "react";
import "./style.css";

const API = "http://localhost:5000/api";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("featured");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");

  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("nexaWishlist") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [showWishlistOnly, setShowWishlistOnly] = useState(false);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("nexaUser")) || null;
    } catch {
      return null;
    }
  });

  const [activePage, setActivePage] = useState("store");
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [authData, setAuthData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState("");
  const [checkoutData, setCheckoutData] = useState({
    phone: "",
    address: ""
  });
  const [orderSuccess, setOrderSuccess] = useState(null);

  // Product details and reviews
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productReviews, setProductReviews] = useState([]);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewData, setReviewData] = useState({
    rating: "5",
    comment: ""
  });

  // Admin dashboard
  const [adminStats, setAdminStats] = useState(null);
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminMessage, setAdminMessage] = useState("");
  const [adminProducts, setAdminProducts] = useState([]);
  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    image_url: ""
  });
  const [editingProductId, setEditingProductId] = useState(null);
  const [adminSaving, setAdminSaving] = useState(false);

  const productEmojis = ["⌚", "👟", "🎧", "🎒"];

  const getToken = () => localStorage.getItem("nexaToken");

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${getToken()}`
  });

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API}/products`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch products");
      }

      setProducts(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem("nexaWishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  const getProductCategory = (product) => {
    if (product.category && String(product.category).trim()) {
      return String(product.category).trim();
    }

    const name = `${product.name} ${product.description || ""}`.toLowerCase();

    if (name.includes("backpack") || name.includes("bag") || name.includes("purse")) {
      return "Bags";
    }

    if (name.includes("sneaker") || name.includes("shoe") || name.includes("footwear")) {
      return "Footwear";
    }

    if (
      name.includes("headphone") ||
      name.includes("watch") ||
      name.includes("speaker") ||
      name.includes("electronic") ||
      name.includes("charger")
    ) {
      return "Electronics";
    }

    return "Other";
  };

  const categories = [
    ...new Set(products.map((product) => getProductCategory(product)))
  ].sort();

  const toggleWishlist = (productId) => {
    const id = String(productId);

    setWishlist((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const isWishlisted = (productId) =>
    wishlist.includes(String(productId));

  const filteredProducts = products
    .filter((product) => {
      const search = searchTerm.toLowerCase().trim();

      const matchesSearch =
        product.name.toLowerCase().includes(search) ||
        (product.description || "").toLowerCase().includes(search);

      const matchesCategory =
        selectedCategory === "all" ||
        getProductCategory(product) === selectedCategory;

      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "in" && Number(product.stock) > 0) ||
        (stockFilter === "out" && Number(product.stock) <= 0);

      const matchesWishlist =
        !showWishlistOnly || isWishlisted(product.id);

      return matchesSearch && matchesCategory && matchesStock && matchesWishlist;
    })
    .sort((a, b) => {
      if (sortOrder === "low-high") return Number(a.price) - Number(b.price);
      if (sortOrder === "high-low") return Number(b.price) - Number(a.price);
      return 0;
    });

  const resetFilters = () => {
    setSearchTerm("");
    setSortOrder("featured");
    setSelectedCategory("all");
    setStockFilter("all");
    setShowWishlistOnly(false);
  };

  const fetchOrders = async () => {
    if (!getToken()) {
      setOrdersError("Please login to view your orders.");
      return;
    }

    setOrdersLoading(true);
    setOrdersError("");

    try {
      const response = await fetch(`${API}/orders/my-orders`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Failed to fetch orders");

      setOrders(data);
    } catch (err) {
      setOrdersError(err.message);
    } finally {
      setOrdersLoading(false);
    }
  };

  const openOrders = () => {
    if (!user || !getToken()) {
      alert("Please login to view your orders.");
      openAuth("login");
      return;
    }

    setActivePage("orders");
    fetchOrders();
  };

  const addToCart = (product) => {
    if (Number(product.stock) <= 0) {
      alert("Product is out of stock!");
      return;
    }

    setCart((previous) => {
      const existing = previous.find((item) => item.id === product.id);

      if (existing) {
        if (existing.quantity >= Number(product.stock)) {
          alert("Available stock limit reached!");
          return previous;
        }

        return previous.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previous, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart((previous) => previous.filter((item) => item.id !== id));
  };

  const updateQuantity = (id, change) => {
    setCart((previous) =>
      previous
        .map((item) => {
          if (item.id === id) {
            const product = products.find((p) => p.id === id);
            const quantity = item.quantity + change;

            if (!product || quantity > Number(product.stock)) return item;

            return { ...item, quantity };
          }

          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const totalPrice = cart.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const openAuth = (mode) => {
    setAuthMode(mode);
    setAuthMessage("");
    setAuthData({ name: "", email: "", password: "" });
    setAuthOpen(true);
  };

  const handleAuthChange = (e) => {
    setAuthData({ ...authData, [e.target.name]: e.target.value });
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthMessage("");
    setAuthLoading(true);

    const endpoint = authMode === "register" ? "register" : "login";

    try {
      const response = await fetch(`${API}/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(authData)
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Authentication failed");

      localStorage.setItem("nexaToken", data.token);
      localStorage.setItem("nexaUser", JSON.stringify(data.user));

      setUser(data.user);
      setAuthOpen(false);
      setAuthData({ name: "", email: "", password: "" });

      alert(data.message || "Login successful!");
    } catch (err) {
      setAuthMessage(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("nexaToken");
    localStorage.removeItem("nexaUser");
    setUser(null);
    setOrders([]);
    setAdminStats(null);
    setAdminOrders([]);
    setActivePage("store");
    alert("You have logged out successfully!");
  };

  const handleCheckoutChange = (e) => {
    setCheckoutData({ ...checkoutData, [e.target.name]: e.target.value });
  };

  const openCheckout = () => {
    if (!user || !getToken()) {
      alert("Please login before checkout.");
      setCartOpen(false);
      openAuth("login");
      return;
    }

    setCheckoutMessage("");
    setCheckoutOpen(true);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setCheckoutMessage("");

    if (!getToken()) {
      setCheckoutMessage("Your login session is missing. Please login again.");
      return;
    }

    if (cart.length === 0) {
      setCheckoutMessage("Your cart is empty.");
      return;
    }

    setCheckoutLoading(true);

    try {
      const response = await fetch(`${API}/orders`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          phone: checkoutData.phone.trim(),
          address: checkoutData.address.trim(),
          items: cart.map((item) => ({
            product_id: item.id,
            quantity: item.quantity
          }))
        })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Unable to place order");

      setOrderSuccess(data);
      setCart([]);
      setCheckoutData({ phone: "", address: "" });
      setCheckoutOpen(false);
      setCartOpen(false);
      fetchProducts();
    } catch (err) {
      setCheckoutMessage(err.message);
    } finally {
      setCheckoutLoading(false);
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });

  // PRODUCT DETAILS AND REVIEWS

  const openProductDetails = async (product) => {
    setSelectedProduct(product);
    setProductReviews([]);
    setReviewMessage("");
    setReviewData({ rating: "5", comment: "" });
    setReviewLoading(true);

    try {
      const response = await fetch(`${API}/products/${product.id}`);
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Unable to load product");

      setSelectedProduct(data.product || product);
      setProductReviews(data.reviews || []);
    } catch (err) {
      setReviewMessage(err.message);
    } finally {
      setReviewLoading(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    setReviewMessage("");

    if (!user || !getToken()) {
      setReviewMessage("Please login to submit a review.");
      return;
    }

    if (!reviewData.comment.trim()) {
      setReviewMessage("Please write a comment.");
      return;
    }

    try {
      const response = await fetch(`${API}/reviews/${selectedProduct.id}`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          rating: Number(reviewData.rating),
          comment: reviewData.comment.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Unable to submit review");

      setReviewMessage("Your review has been submitted!");
      setReviewData({ rating: "5", comment: "" });
      openProductDetails(selectedProduct);
      fetchProducts();
    } catch (err) {
      setReviewMessage(err.message);
    }
  };

  // ADMIN DASHBOARD

  const fetchAdminData = async () => {
    if (!user || user.role !== "admin" || !getToken()) return;

    setAdminLoading(true);
    setAdminMessage("");

    try {
      const [statsResponse, ordersResponse, productsResponse] = await Promise.all([
        fetch(`${API}/admin/stats`, { headers: authHeaders() }),
        fetch(`${API}/admin/orders`, { headers: authHeaders() }),
        fetch(`${API}/products`)
      ]);

      const stats = await statsResponse.json();
      const orderData = await ordersResponse.json();
      const productData = await productsResponse.json();

      if (!statsResponse.ok) throw new Error(stats.message || "Unable to load admin statistics");
      if (!ordersResponse.ok) throw new Error(orderData.message || "Unable to load admin orders");
      if (!productsResponse.ok) throw new Error(productData.message || "Unable to load products");

      setAdminStats(stats);
      setAdminOrders(orderData);
      setAdminProducts(productData);
    } catch (err) {
      setAdminMessage(err.message);
    } finally {
      setAdminLoading(false);
    }
  };

  const openAdmin = () => {
    if (!user || user.role !== "admin") {
      alert("Admin access required.");
      return;
    }

    setActivePage("admin");
    fetchAdminData();
  };

  const handleProductFormChange = (e) => {
    setProductForm({
      ...productForm,
      [e.target.name]: e.target.value
    });
  };

  const saveAdminProduct = async (e) => {
    e.preventDefault();
    setAdminSaving(true);
    setAdminMessage("");

    try {
      const endpoint = editingProductId
        ? `${API}/admin/products/${editingProductId}`
        : `${API}/admin/products`;

      const response = await fetch(endpoint, {
        method: editingProductId ? "PUT" : "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          ...productForm,
          price: Number(productForm.price),
          stock: Number(productForm.stock)
        })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Unable to save product");

      setAdminMessage(editingProductId ? "Product updated successfully!" : "Product added successfully!");
      setProductForm({
        name: "",
        description: "",
        price: "",
        stock: "",
        image_url: ""
      });
      setEditingProductId(null);

      await fetchAdminData();
      await fetchProducts();
    } catch (err) {
      setAdminMessage(err.message);
    } finally {
      setAdminSaving(false);
    }
  };

  const editAdminProduct = (product) => {
    setEditingProductId(product.id);
    setProductForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price || "",
      stock: product.stock || "",
      image_url: product.image_url || ""
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteAdminProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    setAdminMessage("");

    try {
      const response = await fetch(`${API}/admin/products/${id}`, {
        method: "DELETE",
        headers: authHeaders()
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Unable to delete product");

      setAdminMessage("Product deleted successfully!");
      await fetchAdminData();
      await fetchProducts();
    } catch (err) {
      setAdminMessage(err.message);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const response = await fetch(`${API}/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify({ status })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Unable to update order");

      setAdminMessage(`Order #${orderId} updated to ${status}.`);
      fetchAdminData();
    } catch (err) {
      setAdminMessage(err.message);
    }
  };

  return (
    <div className="app">
      <style>{`
        .nexa-action{border:0;border-radius:7px;padding:11px 16px;background:#253c30;color:white;font-weight:bold;cursor:pointer}
        .nexa-action:hover{background:#365844}
        .nexa-secondary{background:#eee9df;color:#253c30}
        .nexa-secondary:hover{background:#e2d8c9}
        .product-detail-btn{width:100%;margin-top:12px;padding:10px;border:1px solid #253c30;background:white;color:#253c30;border-radius:6px;font-weight:bold}
        .product-detail-btn:hover{background:#253c30;color:white}
        .wishlist-heart{z-index:2}
        .admin-page{min-height:80vh;padding:55px 8%;background:#f7f6f2}
        .admin-heading{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:30px}
        .admin-heading h1{font-size:38px;color:#253c30}
        .admin-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;margin-bottom:35px}
        .admin-stat{background:white;padding:24px;border:1px solid #eee9df;border-radius:12px}
        .admin-stat span{display:block;color:#888;font-size:13px;margin-bottom:12px}
        .admin-stat strong{font-size:27px;color:#253c30}
        .admin-panel{background:white;padding:25px;border:1px solid #eee9df;border-radius:12px;margin-bottom:28px}
        .admin-panel h2{font-size:22px;color:#253c30;margin-bottom:20px}
        .admin-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}
        .admin-form input,.admin-form textarea,.admin-form select{width:100%;padding:12px;border:1px solid #ddd;border-radius:6px;font:inherit}
        .admin-form textarea{min-height:85px;resize:vertical}
        .admin-form .full{grid-column:1/-1}
        .admin-form-actions{display:flex;gap:10px;flex-wrap:wrap}
        .admin-table-wrap{overflow-x:auto}
        .admin-table{width:100%;border-collapse:collapse;min-width:650px}
        .admin-table th,.admin-table td{text-align:left;padding:14px 12px;border-bottom:1px solid #eee;font-size:13px}
        .admin-table th{background:#f7f6f2;color:#253c30}
        .admin-table select{padding:8px;border:1px solid #ddd;border-radius:5px}
        .admin-table button{margin:3px}
        .admin-message{padding:12px;background:#edf4ee;color:#287345;border-radius:7px;margin-bottom:18px;font-size:13px}
        .admin-error{background:#fff0ee;color:#c0392b}
        .detail-overlay{position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:5000;display:flex;align-items:center;justify-content:center;padding:20px}
        .detail-modal{position:relative;width:850px;max-width:100%;max-height:90vh;overflow-y:auto;background:white;border-radius:15px;padding:30px}
        .detail-close{position:absolute;right:20px;top:15px;border:0;background:none;font-size:30px}
        .detail-main{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-bottom:30px}
        .detail-image{height:300px;background:#f1eee8;border-radius:10px;display:flex;align-items:center;justify-content:center;overflow:hidden}
        .detail-image img{width:100%;height:100%;object-fit:cover}
        .detail-image span{font-size:100px}
        .detail-info h2{font-size:30px;color:#253c30;margin:12px 0}
        .detail-price{font-size:25px;font-weight:bold;color:#a66d40;margin:15px 0}
        .detail-info p{color:#777;line-height:1.7;margin-bottom:15px}
        .review-section{border-top:1px solid #eee;padding-top:25px}
        .review-section h3{color:#253c30;margin-bottom:15px}
        .review-card{padding:15px;background:#f7f6f2;border-radius:8px;margin-bottom:12px}
        .review-card strong{color:#253c30}
        .review-card p{color:#777;font-size:14px;margin-top:8px;line-height:1.6}
        .review-form{display:grid;gap:12px;margin-top:20px}
        .review-form select,.review-form textarea{width:100%;padding:12px;border:1px solid #ddd;border-radius:6px;font:inherit}
        .review-form textarea{min-height:90px;resize:vertical}
        .review-hint{font-size:13px;color:#888}
        @media(max-width:800px){.admin-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.detail-main{grid-template-columns:1fr}.detail-image{height:230px}}
        @media(max-width:600px){.admin-page{padding:35px 5%}.admin-heading{align-items:flex-start;flex-direction:column}.admin-heading h1{font-size:30px}.admin-stats{gap:10px}.admin-stat{padding:16px}.admin-stat strong{font-size:21px}.admin-form{grid-template-columns:1fr}.admin-form .full{grid-column:auto}.detail-modal{padding:22px}.detail-info h2{font-size:24px}}
      `}</style>

      <nav className="navbar">
        <a href="#home" className="logo" onClick={() => setActivePage("store")}>
          nexa<span>.</span>
        </a>

        <div className="nav-links">
          <button
            className={`nav-page-btn ${activePage === "store" ? "active" : ""}`}
            onClick={() => setActivePage("store")}
          >
            Home
          </button>

          <button
            className="nav-page-btn"
            onClick={() => {
              setActivePage("store");
              setTimeout(() => {
                document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
              }, 100);
            }}
          >
            Products
          </button>

          <button className="nav-page-btn" onClick={openOrders}>My Orders</button>

          {user?.role === "admin" && (
            <button
              className={`nav-page-btn ${activePage === "admin" ? "active" : ""}`}
              onClick={openAdmin}
            >
              Admin
            </button>
          )}

          <button className="cart-btn" onClick={() => setCartOpen(true)}>
            Cart ({cartCount})
          </button>

          {user ? (
            <>
              <span className="user-greeting">Hi, {user.name}</span>
              <button className="account-btn" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <button className="account-btn" onClick={() => openAuth("login")}>Login</button>
          )}
        </div>
      </nav>

      {activePage === "store" ? (
        <>
          <section className="hero" id="home">
            <div className="hero-content">
              <p className="eyebrow">THE EVERYDAY COLLECTION</p>
              <h1>Good finds.<br /><span>Better living.</span></h1>
              <p>
                Discover thoughtfully selected everyday essentials.
                Quality products for your everyday lifestyle.
              </p>
              <a href="#products" className="shop-btn">Explore Products →</a>
            </div>

            <div className="hero-image">
              <div className="hero-circle"></div>
              <div className="hero-emoji">🛍️</div>
              <p>CURATED FOR YOU</p>
            </div>
          </section>

          <section className="products-section" id="products">
            <div className="section-heading">
              <div>
                <p className="eyebrow">OUR COLLECTION</p>
                <h2>Popular Products</h2>
              </div>
              <p>Simple things. Great choices.</p>
            </div>

            <div className="search-container">
              <input
                className="product-search"
                placeholder="Search products by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button className="clear-search-btn" onClick={() => setSearchTerm("")}>
                  Clear
                </button>
              )}
            </div>

            <div className="filter-panel">
              <div className="filter-control">
                <label>Category</label>
                <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                  <option value="all">All Categories</option>
                  {categories.map((category) => (
                    <option value={category} key={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div className="filter-control">
                <label>Availability</label>
                <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}>
                  <option value="all">All Products</option>
                  <option value="in">In Stock</option>
                  <option value="out">Out of Stock</option>
                </select>
              </div>

              <div className="filter-control">
                <label>Sort By</label>
                <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                  <option value="featured">Featured</option>
                  <option value="low-high">Price: Low to High</option>
                  <option value="high-low">Price: High to Low</option>
                </select>
              </div>

              <button
                className={`wishlist-filter-btn ${showWishlistOnly ? "active" : ""}`}
                onClick={() => setShowWishlistOnly((previous) => !previous)}
              >
                ♥ Wishlist ({wishlist.length})
              </button>

              <button className="reset-filters-btn" onClick={resetFilters}>Reset Filters</button>
            </div>

            <div className="results-info">
              <p>
                Showing <strong>{filteredProducts.length}</strong> of{" "}
                <strong>{products.length}</strong> products
                {showWishlistOnly && " in your wishlist"}
              </p>
            </div>

            {loading && <p className="status">Loading products...</p>}
            {error && <p className="error">{error}</p>}
            {!loading && !error && products.length === 0 && <p className="status">No products available.</p>}

            {!loading && !error && products.length > 0 && filteredProducts.length === 0 && (
              <div className="no-products">
                <span>🔎</span>
                <h3>{showWishlistOnly ? "Your Wishlist Is Empty" : "No Products Found"}</h3>
                <p>
                  {showWishlistOnly
                    ? "Tap the heart on a product to save it here."
                    : "Try changing your search or filters."}
                </p>
                <button onClick={resetFilters}>Clear All Filters</button>
              </div>
            )}

            {!loading && !error && filteredProducts.length > 0 && (
              <div className="product-grid">
                {filteredProducts.map((product) => {
                  const index = products.findIndex((item) => item.id === product.id);
                  const saved = isWishlisted(product.id);

                  return (
                    <div className="product-card" key={product.id}>
                      <div className="product-image">
                        {product.image_url ? (
                          <img src={product.image_url} alt={product.name} />
                        ) : (
                          <span>{productEmojis[index % 4]}</span>
                        )}

                        <small>NEW</small>

                        <button
                          className={`wishlist-heart ${saved ? "saved" : ""}`}
                          onClick={() => toggleWishlist(product.id)}
                          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                        >
                          {saved ? "♥" : "♡"}
                        </button>
                      </div>

                      <p className="category">{getProductCategory(product).toUpperCase()}</p>
                      <h3>{product.name}</h3>
                      <p className="description">{product.description}</p>

                      <div className="product-bottom">
                        <strong>₹{Number(product.price).toLocaleString("en-IN")}</strong>
                        <button onClick={() => addToCart(product)} disabled={Number(product.stock) <= 0}>+</button>
                      </div>

                      <p className={`stock ${Number(product.stock) > 0 ? "in-stock" : "out-of-stock"}`}>
                        {Number(product.stock) > 0 ? `Available: ${product.stock}` : "Out of Stock"}
                      </p>

                      <p style={{ fontSize: "12px", color: "#a66d40", marginTop: "8px" }}>
                        ★ {Number(product.average_rating || 0).toFixed(1)} ({product.review_count || 0} reviews)
                      </p>

                      <button className="product-detail-btn" onClick={() => openProductDetails(product)}>
                        View Details & Reviews
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="about" id="about">
            <p className="eyebrow">ABOUT NEXA</p>
            <h2>Less scrolling.<br />More discovering.</h2>
            <p>Your everyday shopping destination. Discover products that make life better.</p>
          </section>

          <footer>
            <a href="#home" className="logo">nexa<span>.</span></a>
            <p>Made with care | CodeAlpha Internship Project</p>
            <p>© 2026 Nexa. All rights reserved.</p>
          </footer>
        </>
      ) : activePage === "orders" ? (
        <section className="orders-page">
          <div className="orders-heading">
            <div>
              <p className="eyebrow">YOUR SHOPPING JOURNEY</p>
              <h1>My Orders</h1>
              <p>Track and view all your previous purchases.</p>
            </div>
            <button className="back-store-btn" onClick={() => setActivePage("store")}>← Back to Store</button>
          </div>

          {ordersLoading && <div className="orders-message">Loading your orders...</div>}

          {!ordersLoading && ordersError && (
            <div className="orders-message orders-error">
              <p>{ordersError}</p>
              <button onClick={fetchOrders}>Try Again</button>
            </div>
          )}

          {!ordersLoading && !ordersError && orders.length === 0 && (
            <div className="orders-empty">
              <div>📦</div>
              <h2>No Orders Yet</h2>
              <p>You haven't placed any orders. Explore our collection and find something you love!</p>
              <button onClick={() => setActivePage("store")}>Start Shopping</button>
            </div>
          )}

          {!ordersLoading && !ordersError && orders.length > 0 && (
            <div className="orders-list">
              {orders.map((order) => (
                <div className="order-card" key={order.id}>
                  <div className="order-card-header">
                    <div>
                      <span className="order-label">ORDER ID</span>
                      <h3>#{order.id}</h3>
                    </div>
                    <span className={`order-status ${String(order.status).toLowerCase()}`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="order-meta">
                    <div>
                      <span>Order Date</span>
                      <strong>{formatDate(order.created_at)}</strong>
                    </div>
                    <div>
                      <span>Total Amount</span>
                      <strong>₹{Number(order.total_amount).toLocaleString("en-IN")}</strong>
                    </div>
                  </div>

                  <div className="order-products">
                    <h4>Items Ordered</h4>
                    {(order.items || []).map((item, index) => (
                      <div className="order-product" key={`${order.id}-${item.product_id}-${index}`}>
                        <div className="order-product-image">
                          {item.image_url ? <img src={item.image_url} alt={item.product_name} /> : <span>📦</span>}
                        </div>
                        <div className="order-product-info">
                          <strong>{item.product_name}</strong>
                          <span>Quantity: {item.quantity}</span>
                        </div>
                        <strong className="order-product-price">
                          ₹{(Number(item.unit_price) * Number(item.quantity)).toLocaleString("en-IN")}
                        </strong>
                      </div>
                    ))}
                  </div>

                  <div className="order-delivery">
                    <div>
                      <span>Delivery Phone</span>
                      <strong>{order.phone}</strong>
                    </div>
                    <div>
                      <span>Delivery Address</span>
                      <strong>{order.address}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="admin-page">
          <div className="admin-heading">
            <div>
              <p className="eyebrow">NEXA MANAGEMENT</p>
              <h1>Admin Dashboard</h1>
              <p>Manage your products, orders and store performance.</p>
            </div>
            <button className="nexa-action nexa-secondary" onClick={() => setActivePage("store")}>
              ← Back to Store
            </button>
          </div>

          {adminMessage && (
            <p className={`admin-message ${adminMessage.toLowerCase().includes("unable") || adminMessage.toLowerCase().includes("error") ? "admin-error" : ""}`}>
              {adminMessage}
            </p>
          )}

          {adminLoading && <p className="status">Loading admin dashboard...</p>}

          {!adminLoading && adminStats && (
            <div className="admin-stats">
              <div className="admin-stat">
                <span>Total Products</span>
                <strong>{adminStats.totalProducts ?? 0}</strong>
              </div>
              <div className="admin-stat">
                <span>Total Customers</span>
                <strong>{adminStats.totalCustomers ?? 0}</strong>
              </div>
              <div className="admin-stat">
                <span>Total Orders</span>
                <strong>{adminStats.totalOrders ?? 0}</strong>
              </div>
              <div className="admin-stat">
                <span>Total Sales</span>
                <strong>₹{Number(adminStats.totalSales || 0).toLocaleString("en-IN")}</strong>
              </div>
            </div>
          )}

          <div className="admin-panel">
            <h2>{editingProductId ? "Update Product" : "Add New Product"}</h2>

            <form className="admin-form" onSubmit={saveAdminProduct}>
              <input
                name="name"
                placeholder="Product name"
                value={productForm.name}
                onChange={handleProductFormChange}
                required
              />

              <input
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Price"
                value={productForm.price}
                onChange={handleProductFormChange}
                required
              />

              <input
                name="stock"
                type="number"
                min="0"
                placeholder="Stock quantity"
                value={productForm.stock}
                onChange={handleProductFormChange}
                required
              />

              <input
                name="image_url"
                type="url"
                placeholder="Image URL (optional)"
                value={productForm.image_url}
                onChange={handleProductFormChange}
              />

              <textarea
                className="full"
                name="description"
                placeholder="Product description"
                value={productForm.description}
                onChange={handleProductFormChange}
              />

              <div className="admin-form-actions full">
                <button className="nexa-action" type="submit" disabled={adminSaving}>
                  {adminSaving ? "Saving..." : editingProductId ? "Update Product" : "Add Product"}
                </button>

                {editingProductId && (
                  <button
                    className="nexa-action nexa-secondary"
                    type="button"
                    onClick={() => {
                      setEditingProductId(null);
                      setProductForm({ name: "", description: "", price: "", stock: "", image_url: "" });
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="admin-panel">
            <h2>Manage Products</h2>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {adminProducts.map((product) => (
                    <tr key={product.id}>
                      <td>{product.name}</td>
                      <td>₹{Number(product.price).toLocaleString("en-IN")}</td>
                      <td>{product.stock}</td>
                      <td>
                        <button className="nexa-action" onClick={() => editAdminProduct(product)}>
                          Edit
                        </button>
                        <button
                          className="nexa-action"
                          style={{ background: "#b33b35" }}
                          onClick={() => deleteAdminProduct(product.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {adminProducts.length === 0 && (
                    <tr><td colSpan="4">No products found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="admin-panel">
            <h2>Manage Customer Orders</h2>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Current Status</th>
                    <th>Update Status</th>
                  </tr>
                </thead>
                <tbody>
                  {adminOrders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>
                        {order.user_name || order.name || "Customer"}
                        <br />
                        {order.email || ""}
                      </td>
                      <td>₹{Number(order.total_amount).toLocaleString("en-IN")}</td>
                      <td>{order.status}</td>
                      <td>
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                  {adminOrders.length === 0 && (
                    <tr><td colSpan="5">No orders found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <button className="nexa-action" onClick={fetchAdminData}>Refresh Dashboard</button>
        </section>
      )}

      {/* PRODUCT DETAILS MODAL */}

      {selectedProduct && (
        <div className="detail-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="detail-modal" onClick={(e) => e.stopPropagation()}>
            <button className="detail-close" onClick={() => setSelectedProduct(null)}>×</button>

            <div className="detail-main">
              <div className="detail-image">
                {selectedProduct.image_url ? (
                  <img src={selectedProduct.image_url} alt={selectedProduct.name} />
                ) : (
                  <span>🛍️</span>
                )}
              </div>

              <div className="detail-info">
                <p className="eyebrow">{getProductCategory(selectedProduct).toUpperCase()}</p>
                <h2>{selectedProduct.name}</h2>
                <div className="detail-price">
                  ₹{Number(selectedProduct.price).toLocaleString("en-IN")}
                </div>
                <p>{selectedProduct.description || "No description available."}</p>
                <p>
                  {Number(selectedProduct.stock) > 0
                    ? `${selectedProduct.stock} items available`
                    : "Currently out of stock"}
                </p>
                <button
                  className="nexa-action"
                  onClick={() => addToCart(selectedProduct)}
                  disabled={Number(selectedProduct.stock) <= 0}
                >
                  Add to Cart
                </button>
              </div>
            </div>

            <div className="review-section">
              <h3>Customer Reviews</h3>

              {reviewLoading && <p>Loading reviews...</p>}

              {!reviewLoading && productReviews.length === 0 && (
                <p className="review-hint">No reviews yet. Be the first to review this product!</p>
              )}

              {!reviewLoading && productReviews.map((review) => (
                <div className="review-card" key={review.id}>
                  <strong>{review.name || review.user_name || "Customer"}</strong>
                  <div style={{ color: "#d28b55", marginTop: "6px" }}>
                    {"★".repeat(Number(review.rating) || 0)}
                    {"☆".repeat(5 - (Number(review.rating) || 0))}
                  </div>
                  <p>{review.comment}</p>
                  {review.created_at && (
                    <span className="review-hint">{formatDate(review.created_at)}</span>
                  )}
                </div>
              ))}

              <h3 style={{ marginTop: "25px" }}>Write a Review</h3>

              {!user ? (
                <p className="review-hint">
                  Please <button className="nexa-action" onClick={() => openAuth("login")}>Login</button> to submit a review.
                </p>
              ) : (
                <form className="review-form" onSubmit={submitReview}>
                  <select
                    value={reviewData.rating}
                    onChange={(e) => setReviewData({ ...reviewData, rating: e.target.value })}
                  >
                    <option value="5">★★★★★ - Excellent</option>
                    <option value="4">★★★★ - Very Good</option>
                    <option value="3">★★★ - Good</option>
                    <option value="2">★★ - Fair</option>
                    <option value="1">★ - Poor</option>
                  </select>

                  <textarea
                    placeholder="Share your experience with this product..."
                    value={reviewData.comment}
                    onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                    required
                  />

                  <button className="nexa-action" type="submit">Submit Review</button>
                </form>
              )}

              {reviewMessage && <p className="review-hint" style={{ marginTop: "12px" }}>{reviewMessage}</p>}
            </div>
          </div>
        </div>
      )}

      {/* CART SIDEBAR */}

      {cartOpen && (
        <div className="cart-overlay" onClick={() => setCartOpen(false)}>
          <div className="cart-sidebar" onClick={(e) => e.stopPropagation()}>
            <div className="cart-header">
              <h2>Your Cart ({cartCount})</h2>
              <button onClick={() => setCartOpen(false)}>×</button>
            </div>

            {cart.length === 0 ? (
              <p className="empty-cart">Your cart is empty!</p>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <div>
                        <h3>{item.name}</h3>
                        <p>₹{Number(item.price).toLocaleString("en-IN")}</p>
                        <div className="quantity-controls">
                          <button onClick={() => updateQuantity(item.id, -1)}>-</button>
                          <span>{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            disabled={item.quantity >= Number(item.stock)}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="cart-item-actions">
                        <strong>₹{(Number(item.price) * item.quantity).toLocaleString("en-IN")}</strong>
                        <button onClick={() => removeFromCart(item.id)}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-total">
                  <h3>Total</h3>
                  <h2>₹{totalPrice.toLocaleString("en-IN")}</h2>
                </div>

                <button className="checkout-btn" onClick={openCheckout}>Proceed to Checkout</button>
              </>
            )}
          </div>
        </div>
      )}

      {/* CHECKOUT MODAL */}

      {checkoutOpen && (
        <div
          className="checkout-overlay"
          onClick={() => {
            if (!checkoutLoading) setCheckoutOpen(false);
          }}
        >
          <div className="checkout-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="checkout-close"
              onClick={() => setCheckoutOpen(false)}
              disabled={checkoutLoading}
            >
              ×
            </button>

            <p className="eyebrow">FINAL STEP</p>
            <h2>Complete Your Order</h2>
            <p className="checkout-subtitle">Enter your delivery details below.</p>

            <div className="checkout-summary">
              <span>{cartCount} item(s)</span>
              <strong>₹{totalPrice.toLocaleString("en-IN")}</strong>
            </div>

            <form onSubmit={handlePlaceOrder}>
              <div className="checkout-field">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter 10-digit phone number"
                  value={checkoutData.phone}
                  onChange={handleCheckoutChange}
                  pattern="[0-9]{10}"
                  maxLength={10}
                  required
                />
              </div>

              <div className="checkout-field">
                <label>Delivery Address</label>
                <textarea
                  name="address"
                  placeholder="House number, street, city, state and PIN code"
                  value={checkoutData.address}
                  onChange={handleCheckoutChange}
                  rows="4"
                  required
                />
              </div>

              <p className="payment-note">Payment method: Demo checkout / Cash on Delivery</p>
              {checkoutMessage && <p className="checkout-error">{checkoutMessage}</p>}

              <button type="submit" className="place-order-btn" disabled={checkoutLoading}>
                {checkoutLoading ? "Placing Order..." : `Place Order · ₹${totalPrice.toLocaleString("en-IN")}`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ORDER SUCCESS */}

      {orderSuccess && (
        <div className="order-success-overlay">
          <div className="order-success-modal">
            <div className="success-icon">✓</div>
            <p className="eyebrow">THANK YOU FOR SHOPPING</p>
            <h2>Order Placed!</h2>
            <p className="success-description">
              Your order has been successfully placed. We're getting it ready!
            </p>

            <div className="success-details">
              <div>
                <span>Order ID</span>
                <strong>#{orderSuccess.orderId}</strong>
              </div>
              <div>
                <span>Total Amount</span>
                <strong>₹{Number(orderSuccess.totalAmount).toLocaleString("en-IN")}</strong>
              </div>
              <div>
                <span>Order Status</span>
                <strong>{orderSuccess.status}</strong>
              </div>
            </div>

            <button className="place-order-btn" onClick={() => setOrderSuccess(null)}>
              Continue Shopping
            </button>
          </div>
        </div>
      )}

      {/* AUTHENTICATION */}

      {authOpen && (
        <div className="auth-overlay" onClick={() => setAuthOpen(false)}>
          <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
            <button className="auth-close" onClick={() => setAuthOpen(false)}>×</button>

            <div className="auth-brand">nexa<span>.</span></div>
            <p className="eyebrow">WELCOME TO NEXA</p>

            <h2>{authMode === "login" ? "Welcome Back!" : "Create Your Account"}</h2>
            <p className="auth-subtitle">
              {authMode === "login"
                ? "Login to continue shopping with us."
                : "Join Nexa and discover something great."}
            </p>

            <form onSubmit={handleAuthSubmit}>
              {authMode === "register" && (
                <div className="auth-field">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={authData.name}
                    onChange={handleAuthChange}
                    required
                  />
                </div>
              )}

              <div className="auth-field">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={authData.email}
                  onChange={handleAuthChange}
                  required
                />
              </div>

              <div className="auth-field">
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  value={authData.password}
                  onChange={handleAuthChange}
                  minLength={6}
                  required
                />
              </div>

              {authMessage && <p className="auth-error">{authMessage}</p>}

              <button type="submit" className="auth-submit" disabled={authLoading}>
                {authLoading
                  ? "Please wait..."
                  : authMode === "login" ? "Login" : "Create Account"}
              </button>
            </form>

            <p className="auth-switch">
              {authMode === "login" ? "Don't have an account?" : "Already have an account?"}
              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === "login" ? "register" : "login");
                  setAuthMessage("");
                  setAuthData({ name: "", email: "", password: "" });
                }}
              >
                {authMode === "login" ? "Register" : "Login"}
              </button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
