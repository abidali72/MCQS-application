import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaShoppingCart, FaArrowLeft, FaCheck } from 'react-icons/fa';
import { useCart } from '../../context/CartContext';
import axios from 'axios';

interface Book {
    id: number;
    title: string;
    author: string;
    price: number;
    discountPrice?: number;
    coverImage: string;
    category: string;
    stock: number;
    description: string;
    previewPdf?: string;
}

const BookDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [book, setBook] = useState<Book | null>(null);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();
    const [added, setAdded] = useState(false);

    useEffect(() => {
        const fetchBook = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/books/${id}`);
                setBook(res.data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching book:', error);
                setLoading(false);
            }
        };
        fetchBook();
    }, [id]);

    const handleAddToCart = () => {
        if (book) {
            addToCart({
                ...book,
                quantity: 1,
                price: book.discountPrice || book.price
            });
            setAdded(true);
            setTimeout(() => setAdded(false), 2000);
        }
    };

    if (loading) return <div className="min-h-screen pt-24 text-center">Loading...</div>;
    if (!book) return <div className="min-h-screen pt-24 text-center">Book not found</div>;

    return (
        <div className="min-h-screen bg-white pt-24 pb-10 px-4 sm:px-6 lg:px-8 font-sans">
            <button
                onClick={() => navigate(-1)}
                className="mb-8 flex items-center text-gray-600 hover:text-indigo-600 transition-colors"
            >
                <FaArrowLeft className="mr-2" /> Back to Store
            </button>

            <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-2">
                    {/* Image Section */}
                    <div className="bg-gray-100 p-10 flex items-center justify-center">
                        <motion.img
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            src={`http://localhost:5000${book.coverImage}`}
                            alt={book.title}
                            className="max-h-[500px] shadow-2xl rounded-lg object-contain transform hover:scale-105 transition-transform duration-500"
                        />
                    </div>

                    {/* Details Section */}
                    <div className="p-10 flex flex-col justify-center">
                        <span className="text-indigo-600 font-semibold uppercase tracking-wider text-sm mb-2">{book.category}</span>
                        <h1 className="text-4xl font-extrabold text-gray-900 mb-2 leading-tight">{book.title}</h1>
                        <p className="text-xl text-gray-500 mb-6">by {book.author}</p>

                        <div className="flex items-end mb-8">
                            {book.discountPrice ? (
                                <>
                                    <span className="text-4xl font-bold text-indigo-600 mr-4">Rs. {book.discountPrice}</span>
                                    <span className="text-xl text-gray-400 line-through mb-1">Rs. {book.price}</span>
                                </>
                            ) : (
                                <span className="text-4xl font-bold text-indigo-600">Rs. {book.price}</span>
                            )}
                        </div>

                        <div className="mb-8 p-6 bg-gray-50 rounded-xl border border-gray-100">
                            <h3 className="font-bold text-gray-900 mb-3 text-lg">Description</h3>
                            <p className="text-gray-600 leading-relaxed whitespace-pre-line">{book.description}</p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 mt-auto">
                            <button
                                onClick={handleAddToCart}
                                disabled={book.stock <= 0}
                                className={`flex-1 py-4 px-6 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center space-x-2 transition-all transform active:scale-95 ${book.stock > 0
                                        ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-xl'
                                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    }`}
                            >
                                {added ? (
                                    <>
                                        <FaCheck className="mr-2" /> Added to Cart
                                    </>
                                ) : book.stock > 0 ? (
                                    <>
                                        <FaShoppingCart className="mr-2" /> Add to Cart
                                    </>
                                ) : (
                                    'Out of Stock'
                                )}
                            </button>

                            {book.previewPdf && (
                                <a
                                    href={`http://localhost:5000${book.previewPdf}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 py-4 px-6 rounded-xl font-bold text-lg border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 flex items-center justify-center transition-colors"
                                >
                                    Preview PDF
                                </a>
                            )}
                        </div>
                        <p className="mt-4 text-sm text-gray-500">
                            {book.stock > 0 ? `${book.stock} copies available` : 'Currently unavailable'}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookDetails;
