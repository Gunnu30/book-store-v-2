import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const AdminBooks = () => {
  const api = import.meta.env.VITE_API_URL;
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingBook, setEditingBook] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchBooks = async () => {
    try {
      setError('');
      const res = await fetch(`${api}/books`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!res.ok) {
        throw new Error('Failed to fetch books');
      }

      const data = await res.json();
      setBooks(data.listBooks || []);
    } catch (err) {
      console.error('Error fetching admin books:', err);
      setError('Unable to load books right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDelete = async (book) => {
    if (!window.confirm(`Delete "${book.title}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`${api}/admin/books/${book.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Delete failed');
      }
      setBooks((prev) => prev.filter((b) => b.id !== book.id));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingBook) return;
    setSaving(true);
    try {
      const res = await fetch(`${api}/admin/books/${editingBook.id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editingBook.title,
          author: editingBook.author,
          description: editingBook.description,
          price: Number(editingBook.price),
          stock_count: Number(editingBook.stock_count),
          cover_url: editingBook.cover_url,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Update failed');
      }
      setBooks((prev) => prev.map((b) => (b.id === editingBook.id ? data.book : b)));
      setEditingBook(null);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ width: '100%', minHeight: '100vh', padding: '2rem' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div
          style={{
            marginBottom: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <h1 style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#D4AF37', margin: 0 }}>
            Book Inventory
          </h1>
          <Link
            to="/admin/add-book"
            style={{
              backgroundColor: '#54c983',
              color: '#fff',
              padding: '0.6rem 1.2rem',
              borderRadius: '0.5rem',
              fontWeight: '600',
              textDecoration: 'none',
            }}
          >
            + Add Book
          </Link>
        </div>

        {loading ? (
          <p style={{ color: '#9ca3af' }}>Loading books...</p>
        ) : error ? (
          <p style={{ color: '#ef4444' }}>{error}</p>
        ) : books.length === 0 ? (
          <p style={{ color: '#9ca3af' }}>No books found.</p>
        ) : (
          <div
            style={{
              display: 'grid',
              gap: '1.5rem',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            }}
          >
            {books.map((book) => (
              <div
                key={book.id}
                style={{
                  borderRadius: '0.75rem',
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                  backgroundColor: '#ffffff',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    height: '200px',
                    width: '100%',
                    backgroundColor: '#e5e7eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {book.cover_url ? (
                    <img
                      src={book.cover_url}
                      alt={book.title}
                      style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                    />
                  ) : (
                    <span style={{ color: '#6b7280' }}>No Cover</span>
                  )}
                </div>

                <div style={{ padding: '1rem', flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h2 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', margin: 0 }}>
                      {book.title}
                    </h2>
                    <p style={{ fontSize: '0.875rem', color: '#4b5563', margin: '0.25rem 0' }}>{book.author}</p>
                    <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#374151' }}>
                      {book.description || 'No description'}
                    </p>
                  </div>

                  <div>
                    <div
                      style={{
                        marginTop: '1rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{ fontWeight: 'bold', color: '#b45309' }}>₹{Number(book.price || 0).toFixed(2)}</span>
                      <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                        Stock: {book.stock_count ?? 0}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                      <button
                        type="button"
                        onClick={() => setEditingBook({ ...book })}
                        style={{
                          flex: 1,
                          padding: '0.45rem',
                          borderRadius: '0.375rem',
                          border: '1px solid #2563eb',
                          backgroundColor: 'transparent',
                          color: '#2563eb',
                          fontWeight: 600,
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(book)}
                        style={{
                          flex: 1,
                          padding: '0.45rem',
                          borderRadius: '0.375rem',
                          border: '1px solid #dc2626',
                          backgroundColor: 'transparent',
                          color: '#dc2626',
                          fontWeight: 600,
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {editingBook && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0,0,0,0.6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
              zIndex: 50,
            }}
          >
            <form
              onSubmit={handleSaveEdit}
              style={{
                backgroundColor: '#fff',
                color: '#111827',
                borderRadius: '0.75rem',
                padding: '1.5rem',
                width: '100%',
                maxWidth: '480px',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
              }}
            >
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Edit Book</h2>
              <input
                className="input-text"
                value={editingBook.title || ''}
                onChange={(e) => setEditingBook({ ...editingBook, title: e.target.value })}
                placeholder="Title"
                required
              />
              <input
                className="input-text"
                value={editingBook.author || ''}
                onChange={(e) => setEditingBook({ ...editingBook, author: e.target.value })}
                placeholder="Author"
                required
              />
              <input
                className="input-text"
                value={editingBook.description || ''}
                onChange={(e) => setEditingBook({ ...editingBook, description: e.target.value })}
                placeholder="Description"
              />
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <input
                  className="input-text"
                  type="number"
                  step="0.01"
                  min="0"
                  value={editingBook.price ?? ''}
                  onChange={(e) => setEditingBook({ ...editingBook, price: e.target.value })}
                  placeholder="Price"
                  required
                />
                <input
                  className="input-text"
                  type="number"
                  min="0"
                  value={editingBook.stock_count ?? 0}
                  onChange={(e) => setEditingBook({ ...editingBook, stock_count: e.target.value })}
                  placeholder="Stock"
                  required
                />
              </div>
              <input
                className="input-text"
                value={editingBook.cover_url || ''}
                onChange={(e) => setEditingBook({ ...editingBook, cover_url: e.target.value })}
                placeholder="Cover URL"
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setEditingBook(null)}
                  style={{ padding: '0.5rem 1rem', borderRadius: '0.375rem', border: '1px solid #9ca3af', backgroundColor: '#fff', color: '#374151' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{ padding: '0.5rem 1rem', borderRadius: '0.375rem', border: 'none', backgroundColor: '#2563eb', color: '#fff', fontWeight: 600 }}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminBooks;
