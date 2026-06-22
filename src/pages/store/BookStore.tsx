import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaShoppingCart, FaSearch, FaFilter, FaStar } from 'react-icons/fa';
import { useCart } from '../../context/CartContext';
import axios from 'axios';

interface Book {
    id: number;
    title: string;
    author: string;
    price: number;
    discountPrice?: number;
    coverImage: string;
    category?: string; // Legacy support
    categoryId?: number;
    bookCategory?: {
        id: number;
        name: string;
    };
    rating?: number;
}

interface Category { // New Interface
    id: number;
    name: string;
    image?: string;
}

const BookStore: React.FC = () => {
    const [books, setBooks] = useState<Book[]>([]);
    const [categories, setCategories] = useState<Category[]>([]); // State for categories
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategoryId, setFilterCategoryId] = useState<number | 'All'>('All'); // Filter by ID
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [booksRes, categoriesRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/books'),
                    axios.get('http://localhost:5000/api/book-categories')
                ]);
                setBooks(booksRes.data);
                setCategories(categoriesRes.data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching data:', error);
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const filteredBooks = books.filter(book =>
        (filterCategoryId === 'All' || book.categoryId === filterCategoryId) &&
        (book.title.toLowerCase().includes(searchTerm.toLowerCase()) || book.author.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="min-h-screen bg-gray-50 pt-20 pb-10 px-4 sm:px-6 lg:px-8 font-sans">
            {/* Hero Section */}
            <div className="text-center mb-12">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4"
                >
                    Discover Your Next Adventure
                </motion.h1>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                    Explore our vast collection of books across various genres. From timeless classics to modern bestsellers, we have something for everyone.
                </p>
            </div>

            {/* Search and Filter */}
            {/* Search and Filter */}
            <div className="max-w-7xl mx-auto mb-10">
                <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-8">
                    <div className="relative w-full md:w-1/2">
                        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by title or author..."
                            className="w-full pl-10 pr-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    <button
                        onClick={() => setFilterCategoryId('All')}
                        className={`p-4 rounded-xl flex flex-col items-center justify-center gap-2 transition-all ${filterCategoryId === 'All' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}
                    >
                        <span className="font-bold">All Books</span>
                    </button>
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => setFilterCategoryId(cat.id)}
                            className={`p-4 rounded-xl flex flex-col items-center justify-center gap-2 transition-all ${filterCategoryId === cat.id ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}
                        >
                            {cat.image ? (
                                <img src={`http://localhost:5000${cat.image}`} alt={cat.name} className="w-12 h-12 object-cover rounded-full" />
                            ) : null}
                            <span className="font-bold text-sm text-center">{cat.name}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Book Grid */}
            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                </div>
            ) : (
                <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                    {filteredBooks.map((book) => (
                        <motion.div
                            key={book.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ y: -5 }}
                            transition={{ duration: 0.2 }}
                            className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 flex flex-col hover:shadow-xl transition-all"
                        >
                            <div className="relative h-64 overflow-hidden bg-gray-200 group">
                                <img
                                    src={`http://localhost:5000${book.coverImage}`}
                                    alt={book.title}
                                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                                />
                                {book.discountPrice && (
                                    <div className="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                                        SALE
                                    </div>
                                )}
                            </div>

                            <div className="p-5 flex-grow flex flex-col">
                                <div className="text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-1">
                                    {book.bookCategory?.name || book.category || 'Uncategorized'}
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-1 leading-tight line-clamp-2">{book.title}</h3>
                                <p className="text-sm text-gray-500 mb-3">{book.author}</p>

                                <div className="flex items-center mb-4">
                                    <div className="flex text-yellow-400 text-sm">
                                        {[...Array(5)].map((_, i) => (
                                            <FaStar key={i} />
                                        ))}
                                    </div>
                                    <span className="text-xs text-gray-400 ml-2">(12 reviews)</span>
                                </div>

                                <div className="mt-auto flex items-center justify-between">
                                    <div className="flex flex-col">
                                        {book.discountPrice ? (
                                            <>
                                                <span className="text-gray-400 line-through text-sm">Rs. {book.price}</span>
                                                <span className="text-xl font-bold text-gray-900">Rs. {book.discountPrice}</span>
                                            </>
                                        ) : (
                                            <span className="text-xl font-bold text-gray-900">Rs. {book.price}</span>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => addToCart({
                                            bookId: book.id,
                                            title: book.title,
                                            author: book.author,
                                            price: book.discountPrice || book.price,
                                            coverImage: book.coverImage,
                                            quantity: 1
                                        })}
                                        className="bg-indigo-600 text-white p-3 rounded-full hover:bg-indigo-700 transition-colors shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                    >
                                        <FaShoppingCart />
                                    </button>
                                </div>
                                <Link
                                    to={`/store/book/${book.id}`}
                                    className="block mt-4 text-center w-full py-2 border border-indigo-600 text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors text-sm font-semibold"
                                >
                                    View Details
                                </Link>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {!loading && filteredBooks.length === 0 && (
                <div className="text-center py-20 text-gray-500">
                    <p className="text-xl">No books found matching your criteria.</p>
                </div>
            )}
        </div>
    );
};

export default BookStore;
