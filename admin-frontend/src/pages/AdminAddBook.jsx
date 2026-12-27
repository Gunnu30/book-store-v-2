import { useSelector } from "react-redux";
import { useState, useEffect } from "react";
import '../styles/admin.css';

const dropZoneStyle = {
    border: '3px dashed #4bbe79c3',
    padding: '20px',
    cursor: 'pointer',
    marginTop: '10px',
    minHeight: '100px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
};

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
    { id: "g16", name: "Comedy" },
];

const AdminAddBook = () => {
    const theme = useSelector((state) => state.theme.theme);
    const isLight = theme === 'light';
    const [title, setTitle] = useState("");
    const [author, setAuthor] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState("");
    const [stockCount, setStockCount] = useState("10");
    const [coverUrl, setCoverUrl] = useState("");
    const [genreList, setGenreList] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    const Api_Url = import.meta.env.VITE_API_URL;

    const updateGenreRow = (index, field, value) => {
        const updated = [...genreList];
        updated[index] = { ...updated[index], [field]: value };

        if (field === 'genre_id') {
            const genreObj = availableGenres.find((g) => g.id === value);
            updated[index].genre = genreObj?.name || "";
        }
        setGenreList(updated);
    };

    const addGenreButtonF = () => {
        setGenreList([...genreList, { genre_id: "", genre: "", score: 5 }]);
    };

    useEffect(() => {
        if (document.querySelector('script[src*="cloudinary"]')) return;
        const script = document.createElement('script');
        script.src = "https://upload-widget.cloudinary.com/latest/global/all.js";
        script.async = true;
        document.body.appendChild(script);
    }, []);

    const openwidget = () => {
        if (!title.trim()) {
            alert("Please enter a Book Name first so we can name the image correctly!");
            return;
        }
        if (!window.cloudinary) {
            alert("Cloudinary script is still loading... please try again in a second.");
            return;
        }
        window.cloudinary.createUploadWidget({
            cloudName: "di7jkwhzr",
            uploadPreset: "book_covers",
            publicId: `${title.trim().replace(/\s+/g, '-').toLowerCase()}-cover`,
            sources: ['local', 'url', 'camera'],
            multiple: false
        }, (error, result) => {
            if (!error && result && result.event === 'success') {
                if (result.info.existing) {
                    alert("Note: This image already exists in your library. Linking to existing file.");
                }
                setCoverUrl(result.info.secure_url);
            }
        }).open();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validGenres = genreList.filter((g) => g.genre_id);
        if (!title.trim() || !author.trim() || !description.trim() || !price || !coverUrl.trim() || validGenres.length === 0) {
            alert("Please fill all fields, upload/enter a cover URL, and select at least one genre!");
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch(`${Api_Url}/admin/add-book`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: title.trim(),
                    author: author.trim(),
                    price: Number(price),
                    stock_count: Number(stockCount || 0),
                    cover_url: coverUrl.trim(),
                    description: description.trim(),
                    genres: validGenres
                }),
            });

            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                alert("Book and Genres saved successfully!");
                setTitle("");
                setAuthor("");
                setDescription("");
                setPrice("");
                setStockCount("10");
                setCoverUrl("");
                setGenreList([]);
            } else {
                alert(data.message || data.error || "Server returned an error. Please check your data.");
            }
        } catch (err) {
            console.error("Error saving book:", err);
            alert("Failed to save book. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const inputClass = `input-text p-2 rounded ${isLight ? 'bg-gray-50 border border-gray-300 text-black' : 'bg-[#1a2a4d] text-white border-none'}`;

    return (
        <div className={`flex flex-col items-center min-h-[calc(100vh-80px)] w-full transition-colors duration-300 ${isLight ? 'bg-gray-100 text-gray-900' : 'text-white'}`}>
            <form onSubmit={handleSubmit} className="add-book-card flex flex-col md:flex-row justify-between w-full max-w-6xl gap-8 p-6">

                {/* Left Section: Book Details */}
                <div className="flex flex-col md:w-1/2 gap-4">
                    <div className={`flex left-card-section flex-col p-6 rounded-lg shadow-lg w-full gap-4 ${isLight ? 'bg-white border border-gray-200' : 'bg-[#0F1C3F] border border-[#D4AF37]/20'}`}>
                        <div className="flex flex-col gap-1">
                            <label className="font-semibold">Book Name:</label>
                            <input onChange={(e) => setTitle(e.target.value)} value={title} className={inputClass} type="text" placeholder="Enter book title" />
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="font-semibold">Author Name:</label>
                            <input onChange={(e) => setAuthor(e.target.value)} value={author} className={inputClass} type="text" placeholder="Enter author name" />
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="font-semibold">Description:</label>
                            <input onChange={(e) => setDescription(e.target.value)} value={description} className={inputClass} type="text" placeholder="Enter Book Description" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1">
                                <label className="font-semibold">Price (₹):</label>
                                <input className={inputClass} onChange={(e) => setPrice(e.target.value)} value={price} placeholder="0.00" type="number" step="0.01" min="0" />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="font-semibold">Stock Count:</label>
                                <input className={inputClass} onChange={(e) => setStockCount(e.target.value)} value={stockCount} placeholder="10" type="number" min="0" />
                            </div>
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="font-semibold">Cover Image URL (or upload below):</label>
                            <input className={inputClass} onChange={(e) => setCoverUrl(e.target.value)} value={coverUrl} placeholder="https://..." type="url" />
                        </div>

                        <div
                            onClick={openwidget}
                            className={`flex rounded-lg self-center w-full transition-all ${isLight ? 'hover:bg-gray-50 bg-white' : 'hover:bg-[#1a2a4d]'}`}
                            style={{ ...dropZoneStyle, borderColor: isLight ? '#ccc' : '#54c983c3' }}
                        >
                            {coverUrl ? <img src={coverUrl} alt="preview" className="h-24 object-contain" /> : "Click to Upload Cover via Cloudinary"}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="add-genre-btn bg-[#54c983] text-white px-6 py-3 rounded hover:bg-[#42a86c] disabled:opacity-50 transition-colors font-bold w-full"
                    >
                        {submitting ? "Saving Book..." : "Add Book With Genres"}
                    </button>
                </div>

                {/* Right Section: Genres */}
                <div className="flex flex-col md:w-1/2 gap-4 options-card">
                    <div className={`flex flex-col w-full p-6 rounded-lg shadow-lg gap-3 ${isLight ? 'bg-white border border-gray-200' : 'bg-[#0F1C3F] border border-[#D4AF37]/20'}`}>
                        <h2 className="font-semibold text-lg">Genres & Relevance Score</h2>
                        {genreList.map((genre, index) => (
                            <div key={index} className="flex items-center gap-2">
                                <select
                                    value={genre.genre_id}
                                    onChange={(e) => updateGenreRow(index, 'genre_id', e.target.value)}
                                    className={`input-text flex-grow p-2 rounded ${isLight ? 'bg-gray-50 border border-gray-300' : 'bg-[#1a2a4d] text-white'}`}
                                >
                                    <option value="">Select Genre</option>
                                    {availableGenres.filter((g) =>
                                        genreList.every((selected) => selected.genre_id !== g.id || selected === genre)
                                    ).map((g) => (
                                        <option key={g.id} value={g.id}>{g.name}</option>
                                    ))}
                                </select>

                                <input
                                    type="range" min="1" max="10" step="1"
                                    className="accent-[#54c983] w-24"
                                    value={genre.score}
                                    onChange={(e) => updateGenreRow(index, "score", Number(e.target.value))}
                                />
                                <span className={`w-6 text-center ${isLight ? 'text-black' : 'text-white'}`}>{genre.score}</span>

                                <button
                                    type="button"
                                    onClick={() => setGenreList(genreList.filter((_, i) => i !== index))}
                                    className="text-red-500 hover:text-red-700 font-bold px-2"
                                >
                                    ✕
                                </button>
                            </div>
                        ))}

                        <button
                            type="button"
                            onClick={addGenreButtonF}
                            className={`add-genre-btn border-2 border-dashed rounded transition-colors ${isLight
                                ? 'border-gray-300 text-gray-500 hover:border-emerald-500 hover:text-emerald-600 hover:bg-emerald-50/50'
                                : 'border-gray-700 text-gray-400 hover:border-[#54c983] hover:text-[#54c983] hover:bg-[#54c983]/10'
                            }`}
                        >
                            + Add Genre Row
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default AdminAddBook;
