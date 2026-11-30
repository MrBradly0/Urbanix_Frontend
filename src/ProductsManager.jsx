
import { useCallback, useEffect, useState } from 'react';

const API = '/api/admin-products.php';

const emptyProduct = {
  name: '',
  brand: 'URBANX',
  description: '',
  price: '',
  currency: 'GHS',
  category: '',
  stock_quantity: '0',
  sizes: '',
  colours: '',
  is_published: '0',
};

export default function ProductsManager({ token, onNotice, onError }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [image, setImage] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);

  const request = useCallback(async (url, options = {}) => {
    const isFormData =
      typeof FormData !== 'undefined' &&
      options.body instanceof FormData;

    const headers = {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.body && !isFormData
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.success === false) {
      throw new Error(
        data.message || `Request failed (${response.status})`
      );
    }

    return data;
  }, [token]);

  const loadProducts = useCallback(async () => {
    try {
      const data = await request(API);
      setProducts(data.products || []);
    } catch (error) {
      onError?.(error.message);
    }
  }, [request, onError]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  function changeField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function resetForm() {
    setForm(emptyProduct);
    setImage(null);
    setEditingId(null);

    const fileInput = document.getElementById('apro-product-image');
    if (fileInput) fileInput.value = '';
  }

  async function saveProduct(event) {
    event.preventDefault();
    setBusy(true);
    onError?.('');
    onNotice?.('');

    try {
      if (editingId !== null) {
        const payload = {
          ...form,
          price: Number(form.price),
          stock_quantity: Number(form.stock_quantity),
          is_published: Number(form.is_published),
        };

        await request(API, {
          method: 'PATCH',
          body: JSON.stringify({
            id: editingId,
            ...payload,
          }),
        });

        onNotice?.('Product updated successfully.');
      } else {
        const data = new FormData();

        Object.entries(form).forEach(([key, value]) => {
          data.append(key, value);
        });

        if (image) data.append('image', image);

        await request(API, {
          method: 'POST',
          body: data,
        });

        onNotice?.('Product created successfully.');
      }

      resetForm();
      await loadProducts();
    } catch (error) {
      onError?.(error.message);
    } finally {
      setBusy(false);
    }
  }

  function startEditing(product) {
    setEditingId(product.id);
    setForm({
      name: product.name || '',
      brand: product.brand || '',
      description: product.description || '',
      price: String(product.price ?? ''),
      currency: product.currency || 'GHS',
      category: product.category || '',
      stock_quantity: String(product.stock_quantity ?? 0),
      sizes: product.sizes || '',
      colours: product.colours || '',
      is_published: String(product.is_published ?? 0),
    });
    setImage(null);

    document.getElementById('apro-product-form')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  async function togglePublished(product) {
    setBusy(true);
    onError?.('');
    onNotice?.('');

    try {
      const nextStatus = Number(product.is_published) === 1 ? 0 : 1;

      await request(API, {
        method: 'PATCH',
        body: JSON.stringify({
          id: product.id,
          is_published: nextStatus,
        }),
      });

      onNotice?.(
        nextStatus === 1
          ? 'Product published.'
          : 'Product unpublished.'
      );

      await loadProducts();
    } catch (error) {
      onError?.(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteProduct(product) {
    const confirmed = window.confirm(
      `Delete "${product.name}"? This action may be blocked if the product is linked to an order.`
    );

    if (!confirmed) return;

    setBusy(true);
    onError?.('');
    onNotice?.('');

    try {
      await request(API, {
        method: 'DELETE',
        body: JSON.stringify({ id: product.id }),
      });

      onNotice?.('Product deleted successfully.');

      if (String(editingId) === String(product.id)) resetForm();

      await loadProducts();
    } catch (error) {
      onError?.(error.message);
    } finally {
      setBusy(false);
    }
  }

  const fieldStyle = {
    width: '100%',
    padding: '10px 12px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    boxSizing: 'border-box',
    background: '#fff',
    color: '#111827',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '13px',
    fontWeight: 600,
    marginBottom: '6px',
  };

  const buttonStyle = {
    padding: '9px 13px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    background: '#fff',
    color: '#111827',
    cursor: 'pointer',
    fontWeight: 600,
  };

  return (
    <div>
      <div style={{ marginBottom: 22 }}>
        <h2 style={{ marginBottom: 6 }}>Product management</h2>
        <p style={{ margin: 0, color: '#6b7280', fontSize: 14 }}>
          Add products, manage inventory, and control what appears in your store.
        </p>
      </div>

      <form
        id="apro-product-form"
        onSubmit={saveProduct}
        style={{
          background: '#fff',
          border: '1px solid #e5e7eb',
          borderRadius: 12,
          padding: 20,
          marginBottom: 26,
        }}
      >
        <h3 style={{ marginTop: 0 }}>
          {editingId !== null ? 'Edit product' : 'Add a product'}
        </h3>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 16,
          }}
        >
          <label>
            <span style={labelStyle}>Product name *</span>
            <input
              style={fieldStyle}
              name="name"
              value={form.name}
              onChange={changeField}
              required
            />
          </label>

          <label>
            <span style={labelStyle}>Brand</span>
            <input
              style={fieldStyle}
              name="brand"
              value={form.brand}
              onChange={changeField}
            />
          </label>

          <label>
            <span style={labelStyle}>Price *</span>
            <input
              style={fieldStyle}
              type="number"
              name="price"
              min="0.01"
              step="0.01"
              value={form.price}
              onChange={changeField}
              required
            />
          </label>

          <label>
            <span style={labelStyle}>Currency</span>
            <select
              style={fieldStyle}
              name="currency"
              value={form.currency}
              onChange={changeField}
            >
              <option value="GHS">GHS (GH₵)</option>
              <option value="USD">USD ($)</option>
              <option value="GBP">GBP (£)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </label>

          <label>
            <span style={labelStyle}>Category *</span>
            <input
              style={fieldStyle}
              name="category"
              value={form.category}
              onChange={changeField}
              required
              placeholder="e.g. Clothing"
            />
          </label>

          <label>
            <span style={labelStyle}>Stock quantity *</span>
            <input
              style={fieldStyle}
              type="number"
              name="stock_quantity"
              min="0"
              step="1"
              value={form.stock_quantity}
              onChange={changeField}
              required
            />
          </label>

          <label>
            <span style={labelStyle}>Sizes</span>
            <input
              style={fieldStyle}
              name="sizes"
              value={form.sizes}
              onChange={changeField}
              placeholder="S, M, L, XL"
            />
          </label>

          <label>
            <span style={labelStyle}>Colours</span>
            <input
              style={fieldStyle}
              name="colours"
              value={form.colours}
              onChange={changeField}
              placeholder="Black, White, Blue"
            />
          </label>

          <label>
            <span style={labelStyle}>Visibility</span>
            <select
              style={fieldStyle}
              name="is_published"
              value={form.is_published}
              onChange={changeField}
            >
              <option value="0">Draft — hidden from store</option>
              <option value="1">Published — visible in store</option>
            </select>
          </label>

          {editingId === null && (
            <label>
              <span style={labelStyle}>Product image *</span>
              <input
                id="apro-product-image"
                style={fieldStyle}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) =>
                  setImage(event.target.files?.[0] || null)
                }
                required
              />
              <small style={{ color: '#6b7280' }}>
                JPG, PNG, or WebP. Maximum 5 MB.
              </small>
            </label>
          )}
        </div>

        <label style={{ display: 'block', marginTop: 16 }}>
          <span style={labelStyle}>Description</span>
          <textarea
            style={{ ...fieldStyle, minHeight: 100, resize: 'vertical' }}
            name="description"
            value={form.description}
            onChange={changeField}
            placeholder="Describe the product..."
          />
        </label>

        <div
          style={{
            display: 'flex',
            gap: 10,
            flexWrap: 'wrap',
            marginTop: 18,
          }}
        >
          <button
            type="submit"
            disabled={busy}
            style={{
              ...buttonStyle,
              background: '#111827',
              color: '#fff',
              borderColor: '#111827',
              opacity: busy ? 0.6 : 1,
            }}
          >
            {busy
              ? 'Please wait...'
              : editingId !== null
                ? 'Save changes'
                : 'Add product'}
          </button>

          {editingId !== null && (
            <button
              type="button"
              style={buttonStyle}
              onClick={resetForm}
              disabled={busy}
            >
              Cancel editing
            </button>
          )}
        </div>
      </form>

      <div>
        <h3>Existing products ({products.length})</h3>

        {products.length === 0 ? (
          <p style={{ color: '#6b7280' }}>
            No products found yet. Add your first product above.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {products.map((product) => (
              <div
                key={product.id}
                style={{
                  display: 'flex',
                  gap: 16,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  padding: 16,
                  background: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: 12,
                }}
              >
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    style={{
                      width: 76,
                      height: 76,
                      objectFit: 'cover',
                      borderRadius: 8,
                      background: '#f3f4f6',
                    }}
                    onError={(event) => {
                      event.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: 76,
                      height: 76,
                      borderRadius: 8,
                      background: '#f3f4f6',
                      display: 'grid',
                      placeItems: 'center',
                      color: '#6b7280',
                      fontSize: 12,
                    }}
                  >
                    No image
                  </div>
                )}

                <div style={{ flex: '1 1 220px' }}>
                  <strong>{product.name}</strong>
                  <div style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>
                    {product.brand || 'No brand'} · {product.category || 'Uncategorised'}
                  </div>
                  <div style={{ marginTop: 5 }}>
                    {product.currency || 'GHS'} {Number(product.price || 0).toFixed(2)}
                    {' · '}Stock: {product.stock_quantity ?? 0}
                  </div>
                  <div style={{ marginTop: 5, fontSize: 12, color: '#6b7280' }}>
                    Sizes: {product.sizes || 'N/A'} · Colours: {product.colours || 'N/A'}
                  </div>
                  <div style={{ marginTop: 5, fontSize: 12 }}>
                    {Number(product.is_published) === 1
                      ? 'Published'
                      : 'Draft / unpublished'}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    style={buttonStyle}
                    onClick={() => startEditing(product)}
                    disabled={busy}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    style={buttonStyle}
                    onClick={() => togglePublished(product)}
                    disabled={busy}
                  >
                    {Number(product.is_published) === 1 ? 'Unpublish' : 'Publish'}
                  </button>

                  <button
                    type="button"
                    style={{ ...buttonStyle, color: '#b91c1c' }}
                    onClick={() => deleteProduct(product)}
                    disabled={busy}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
