import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import '../global.css';

const AdminDashboard = () => {
  const theme = useSelector((state) => state.theme.theme);
  const isDark = theme === 'dark';
  const [users, setUsers] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      const api = import.meta.env.VITE_API_URL;
      setLoading(true);
      setError('');
      try {
        const [usersRes, booksRes] = await Promise.all([
          fetch(`${api}/admin/dashboard`, { method: 'GET', credentials: 'include' }),
          fetch(`${api}/books`, { method: 'GET', credentials: 'include' }),
        ]);

        if (!usersRes.ok) {
          throw new Error(`Failed to fetch users (${usersRes.status})`);
        }
        if (!booksRes.ok) {
          throw new Error(`Failed to fetch books (${booksRes.status})`);
        }

        const usersData = await usersRes.json();
        const booksData = await booksRes.json();

        setUsers(Array.isArray(usersData?.data) ? usersData.data : []);
        setBooks(Array.isArray(booksData?.listBooks) ? booksData.listBooks : []);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
        setError(err.message || 'Unable to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const lowStockCount = books.filter((b) => Number(b.stock_count ?? 0) <= 5).length;
  const cardBg = isDark ? 'bg-[#1a2a4d] border-[#D4AF37]/30' : 'bg-white border-gray-200';
  const textMuted = isDark ? 'text-gray-300' : 'text-gray-600';

  return (
    <div className="w-full min-h-[calc(100vh-80px)] p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold m-0">Admin Dashboard</h1>
            <p className={`text-sm m-0 ${textMuted}`}>Overview of store users and inventory.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/admin/add-book" className="bg-[#54c983] hover:bg-[#42a86c] text-white px-4 py-2 rounded-lg font-semibold">
              + Add Book
            </Link>
            <Link to="/admin/books" className="border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37]/10 px-4 py-2 rounded-lg font-semibold">
              Manage Books
            </Link>
          </div>
        </div>

        {loading ? (
          <p className={textMuted}>Loading dashboard...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-3 mb-8">
              <div className={`p-6 rounded-xl border shadow-sm ${cardBg}`}>
                <p className={`text-sm m-0 ${textMuted}`}>Registered Accounts</p>
                <div className="text-3xl font-bold text-[#D4AF37] mt-2">{users.length}</div>
              </div>
              <div className={`p-6 rounded-xl border shadow-sm ${cardBg}`}>
                <p className={`text-sm m-0 ${textMuted}`}>Total Books</p>
                <div className="text-3xl font-bold text-[#54c983] mt-2">{books.length}</div>
              </div>
              <div className={`p-6 rounded-xl border shadow-sm ${cardBg}`}>
                <p className={`text-sm m-0 ${textMuted}`}>Low Stock (≤ 5)</p>
                <div className="text-3xl font-bold text-amber-500 mt-2">{lowStockCount}</div>
              </div>
            </div>

            <div className={`rounded-xl border shadow-sm overflow-hidden ${cardBg}`}>
              <div className="p-4 border-b border-gray-500/20">
                <h2 className="text-lg font-semibold">Registered Users</h2>
              </div>
              {users.length === 0 ? (
                <p className={`p-4 m-0 ${textMuted}`}>No users found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className={isDark ? 'bg-[#0F1C3F]/60' : 'bg-gray-50'}>
                      <tr>
                        <th className="p-3">Username</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Role</th>
                        <th className="p-3">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-500/20">
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td className="p-3 font-medium">{u.username}</td>
                          <td className="p-3">{u.email}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${u.role === 'admin' ? 'bg-[#D4AF37]/20 text-[#D4AF37]' : 'bg-blue-500/20 text-blue-400'}`}>
                              {u.role || 'user'}
                            </span>
                          </td>
                          <td className="p-3">{u.created_at ? new Date(u.created_at).toLocaleDateString() : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
