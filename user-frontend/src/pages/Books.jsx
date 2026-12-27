import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import '../styles/books.css';
import '../global.css';

const Books = () => {
    const api_url = import.meta.env.VITE_API_URL;
    const [booksList, setBooksList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("default");

    useEffect(() => {
        const fetchBooks = async () => {
            try {
                setError("");
                const res = await fetch(`${api_url}/books`, {
                    method: 'GET',
                    credentials: "include"
                });
                if (!res.ok) {
                    throw new Error(`Failed to load books (${res.status})`);
                }
                const data = await res.json();
                setBooksList(data.listBooks || []);
            } catch (e) {
                console.error("GET method Error in books list:", e.message);
                setError("Unable to load books right now. Please try again.");
            } finally {
                setLoading(false);
            }
        };
        fetchBooks();
    }, [api_url]);

    const getOptimisedUrl = (url) => {
        if (!url) return "";
        if (url.includes('cloudinary.com')) {
            return url.replace('/upload/', '/upload/f_auto,q_auto/');
        }
        return url;
    };

    const filteredBooks = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        let result = booksList.filter((book) => {
            if (!query) return true;
            return (
                book.title?.toLowerCase().includes(query) ||
                book.author?.toLowerCase().includes(query) ||
                book.description?.toLowerCase().includes(query)
            );
        });

        if (sortBy === "price-asc") {
            result = [...result].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
        } else if (sortBy === "price-desc") {
            result = [...result].sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
        } else if (sortBy === "title-asc") {
            result = [...result].sort((a, b) => String(a.title || "").localeCompare(String(b.title || "")));
        } else if (sortBy === "in-stock") {
            result = result.filter((b) => Number(b.stock_count ?? 0) > 0);
        }

        return result;
    }, [booksList, searchQuery, sortBy]);

    const renderBookItem = (book) => {
        const { id, title, author, cover_url, description, price } = book;
        const safeDesc = description || "No description available.";
        return (
            <li className="books-card" key={id}>
                <Link
                    to={`/book/${id}`}
                    state={{ fullBookData: book }}
                    className="flex flex-row h-[200px] border rounded-lg shadow-sm hover:shadow-md transition-shadow shadow-[#B8860B] overflow-hidden"
                >
                    <img
                        className="w-[130px] object-cover h-full shrink-0"
                        src={getOptimisedUrl(cover_url)}
                        alt={title}
                        width="130"
                        height="200"
                        loading="lazy"
                    />

                    <div className="h-full flex flex-col justify-between overflow-hidden" style={{ padding: "8px" }}>
                        <div>
                            <h1 className="text-[18px] font-bold leading-tight mb-1">{title}</h1>
                            {author && <p className="text-xs opacity-75 mb-1">by {author}</p>}
                            <p className="flex-wrap text-sm">
                                {safeDesc.length > 50
                                    ? `${safeDesc.substring(0, 50)}...`
                                    : safeDesc}
                            </p>
                        </div>
                        <span className="text-[#B8860B] font-bold">
                            Price: ₹{Number(price || 0).toFixed(2)}
                        </span>
                    </div>
                </Link>
            </li>
        );
    };

    return (
        <div className="main-container-Books w-full min-h-[calc(100vh-70px)]">
            <div className="search-filter-container flex flex-wrap gap-4 justify-around items-center w-full p-4">
                <div className="search-bar-container">
                    <input
                        type="text"
                        placeholder="Search titles, authors..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="filter-container">
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        aria-label="Filter or sort books"
                    >
                        <option value="default">Sort / Filter: Default</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="title-asc">Title: A to Z</option>
                        <option value="in-stock">In Stock Only</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="flex w-full justify-center items-center py-12">
                    <p>Loading books...</p>
                </div>
            ) : error ? (
                <div className="flex w-full justify-center items-center py-12">
                    <p className="text-red-500">{error}</p>
                </div>
            ) : filteredBooks.length > 0 ? (
                <ul className="books-card-container flex flex-wrap w-full items-center">
                    {filteredBooks.map((book) => renderBookItem(book))}
                </ul>
            ) : (
                <div className="flex w-full justify-center items-center py-12">
                    <p>No books match your search.</p>
                </div>
            )}
        </div>
    );
};

export default Books;
