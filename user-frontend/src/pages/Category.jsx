import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { setBookToCart } from "../store/cartSlice";

const availableGenres = [
  { id: "g1", name: "Romance" },
  { id: "g2", name: "Psychology" },
  { id: "g3", name: "Poems" },
  { id: "g4", name: "Self Development" },
  { id: "g5", name: "Fiction" },
  { id: "g6", name: "Science" },
  { id: "g7", name: "History" },
  { id: "g8", name: "Philosophy" },
  { id: "g9", name: "Crime" },
  { id: "g10", name: "Thriller" },
  { id: "g11", name: "Fantasy" },
  { id: "g12", name: "Biography" },
  { id: "g13", name: "Health" },
  { id: "g14", name: "Business" },
  { id: "g15", name: "Non-Fiction" },
  { id: "g16", name: "Comedy" }
];

const Category = () => {
  const [listBooks, setListBooks] = useState([]);
  const [genreId, setGenreId] = useState("g1");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addingId, setAddingId] = useState(null);
  const theme = useSelector((state) => state.theme.theme);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isLight = theme === "light";

  useEffect(() => {
    const fetchBooksByGenre = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/books-genre/${genreId}`,
          {
            method: "GET",
            credentials: "include",
            headers: { "Content-Type": "application/json" }
          }
        );
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || data.message || "Error fetching books by genre");
        }

        const sorted = (data.listBooks || []).sort(
          (a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0)
        );
        setListBooks(sorted);
      } catch (e) {
        console.error("Error fetching books by genre:", e.message);
        setError("Failed to load books for this category.");
        setListBooks([]);
      } finally {
        setLoading(false);
      }
    };
    fetchBooksByGenre();
  }, [genreId]);

  const handleAddToCart = async (book) => {
    const inStock = book.stock_count == null || Number(book.stock_count) > 0;
    if (!inStock || addingId === book.id) return;

    setAddingId(book.id);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/add-to-cart`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: book.id,
          quantity: 1,
          price: book.price,
          cover_url: book.cover_url,
          title: book.title
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Failed to add book to cart");
      }
      dispatch(setBookToCart({
        id: book.id,
        quantity: 1,
        title: book.title,
        price: book.price,
        cover_url: book.cover_url
      }));
      navigate("/cart");
    } catch (e) {
      alert(e.message || "Could not add book to cart.");
    } finally {
      setAddingId(null);
    }
  };

  const displayBooks = listBooks;
  const currentGenre = availableGenres.find((g) => g.id === genreId);

  const handleChange = (e) => setGenreId(e.target.value);

  return (
    <div
      className={`w-full min-h-screen p-6 transition-colors duration-300 ${
        isLight ? "bg-gray-50 text-gray-900" : "bg-[#0F1C3F] text-white"
      }`}
    >
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-6">Browse by Category</h1>

        {/* Genre Selector */}
        <div className="flex items-center gap-4">
          <label className="text-lg font-semibold">Select Genre:</label>
          <select
            value={genreId}
            onChange={handleChange}
            className={`px-4 py-2 rounded-lg border-2 font-semibold text-lg ${
              isLight
                ? "bg-white border-blue-400 text-gray-900 hover:border-blue-600"
                : "bg-[#1a2a4d] border-blue-500 text-white hover:border-blue-400"
            } transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500`}
          >
            {availableGenres.map((each) => (
              <option key={each.id} value={each.id}>
                {each.name}
              </option>
            ))}
          </select>
        </div>
        {currentGenre && !loading && (
          <p className="mt-4 text-xl font-semibold opacity-80">
            Showing {displayBooks.length} books in {currentGenre.name}
          </p>
        )}
      </div>

      {/* Books Grid */}
      {loading ? (
        <div className="text-center py-16">
          <p className="text-xl opacity-70">Loading books...</p>
        </div>
      ) : error ? (
        <div className="text-center py-16">
          <p className="text-xl text-red-500">{error}</p>
        </div>
      ) : displayBooks.length === 0 ? (
        <div
          className={`text-center py-16 rounded-lg ${
            isLight ? "bg-white" : "bg-[#1a2a4d]"
          }`}
        >
          <p className="text-xl opacity-60 mb-4">
            No books found in this category.
          </p>
          <p className="text-sm opacity-50">
            Try selecting another genre above.
          </p>
        </div>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {displayBooks.map((book) => {
            const inStock = book.stock_count == null || Number(book.stock_count) > 0;
            return (
              <div
                key={book.id}
                className={`rounded-lg overflow-hidden shadow-lg transition-transform duration-300 hover:scale-105 hover:shadow-2xl ${
                  isLight ? "bg-white" : "bg-[#1a2a4d]"
                }`}
              >
                {/* Book Cover */}
                <Link
                  to={`/book/${book.id}`}
                  state={{ fullBookData: book }}
                  className="relative overflow-hidden h-48 flex items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600 hover:from-blue-500 hover:to-blue-700 transition-all"
                >
                  {book.cover_url ? (
                    <img
                      src={book.cover_url}
                      alt={book.title}
                      className="w-[100px] h-[150px] object-cover rounded-lg shadow-md hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="text-white text-center px-4">
                      <p className="font-semibold">No Cover</p>
                    </div>
                  )}
                  {book.relevanceScore > 0 && (
                    <div className="absolute top-2 right-2 bg-yellow-400 text-gray-900 px-2 py-1 rounded-full text-xs font-bold shadow-lg">
                      ★ {book.relevanceScore}/10
                    </div>
                  )}
                </Link>

                {/* Book Info */}
                <div className="p-4">
                  <Link to={`/book/${book.id}`} state={{ fullBookData: book }}>
                    <h3 className="font-bold text-lg mb-2 line-clamp-2 hover:text-blue-500">
                      {book.title}
                    </h3>
                  </Link>
                  <p
                    className={`text-sm mb-3 ${
                      isLight ? "text-gray-600" : "text-gray-400"
                    }`}
                  >
                    by {book.author || "Unknown Author"}
                  </p>

                  <p
                    className={`text-xs mb-4 line-clamp-2 ${
                      isLight ? "text-gray-500" : "text-gray-400"
                    }`}
                  >
                    {book.description || "No description available"}
                  </p>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xl font-bold text-green-500">
                      ₹{Number(book.price || 0).toFixed(2)}
                    </span>
                    <button
                      type="button"
                      disabled={!inStock || addingId === book.id}
                      onClick={() => handleAddToCart(book)}
                      className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white px-3 py-2 rounded-lg text-sm font-semibold transition-colors"
                    >
                      {!inStock ? "Out of Stock" : addingId === book.id ? "Adding..." : "Add to Cart"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Category;
