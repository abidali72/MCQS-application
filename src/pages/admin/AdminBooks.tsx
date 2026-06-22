import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { FaPlus, FaEdit, FaTrash, FaTimes, FaUpload, FaFilePdf } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

interface Book {
    id: number;
    title: string;
    author: string;
    price: number;
    discountPrice?: number;
    categoryId?: number;
    bookCategory?: {
        id: number;
        name: string;
    };
    stock: number;
    description: string;
    coverImage: string;
    previewPdf?: string;
}

interface Category {
    id: number;
    name: string;
}

const AdminBooks: React.FC = () => {
    const { user } = useAuth();
    const [books, setBooks] = useState<Book[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentBook, setCurrentBook] = useState<Partial<Book>>({});
    const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
    const [pdfFile, setPdfFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);

    const titleRef = useRef<HTMLInputElement>(null);

    const fetchBooks = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/books');
            setBooks(res.data);
        } catch (error) {
            console.error('Error fetching books', error);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/book-categories');
            setCategories(res.data);
        } catch (error) {
            console.error('Error fetching categories', error);
        }
    };

    useEffect(() => {
        fetchBooks();
        fetchCategories();
    }, []);

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this book?')) {
            try {
                const token = user?.token;
                await axios.delete(`http://localhost:5000/api/books/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                fetchBooks();
            } catch (error) {
                console.error('Error deleting book', error);
                alert('Failed to delete book');
            }
        }
    };

    const handleEdit = (book: Book) => {
        setCurrentBook(book);
        setCoverImageFile(null);
        setPdfFile(null);
        setIsModalOpen(true);
    };

    const handleAdd = () => {
        setCurrentBook({});
        setCoverImageFile(null);
        setPdfFile(null);
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData();
        formData.append('title', currentBook.title || '');
        formData.append('author', currentBook.author || '');
        formData.append('price', String(currentBook.price || 0));
        formData.append('discountPrice', String(currentBook.discountPrice || 0));
        formData.append('categoryId', String(currentBook.categoryId || '')); // Send ID instead of name
        formData.append('stock', String(currentBook.stock || 0));
        formData.append('description', currentBook.description || '');

        if (coverImageFile) {
            formData.append('coverImage', coverImageFile);
        }
        if (pdfFile) {
            formData.append('previewPdf', pdfFile);
        }

        try {
            const token = user?.token;
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            };

            if (currentBook.id) {
                await axios.put(`http://localhost:5000/api/books/${currentBook.id}`, formData, config);
            } else {
                await axios.post('http://localhost:5000/api/books', formData, config);
            }

            setIsModalOpen(false);
            fetchBooks();
        } catch (error: any) {
            console.error('Error saving book', error);
            const message = error.response?.data?.message || 'Failed to save book';
            const detail = error.response?.data?.error || '';
            alert(`${message}\n${detail}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 bg-gray-50 min-h-screen font-sans">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Book Management</h1>
                <button
                    onClick={handleAdd}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-full flex items-center gap-2 shadow-lg hover:bg-indigo-700 transition"
                >
                    <FaPlus /> Add New Book
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-100 text-gray-600 uppercase text-xs font-semibold">
                        <tr>
                            <th className="p-4">Cover</th>
                            <th className="p-4">Title</th>
                            <th className="p-4">Author</th>
                            <th className="p-4">Price</th>
                            <th className="p-4">Stock</th>
                            <th className="p-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {books.map(book => (
                            <tr key={book.id} className="hover:bg-gray-50 transition">
                                <td className="p-4">
                                    <img src={`http://localhost:5000${book.coverImage}`} alt={book.title} className="w-12 h-16 object-cover rounded shadow" />
                                </td>
                                <td className="p-4 font-medium text-gray-900">{book.title}</td>
                                <td className="p-4 text-gray-600">{book.author}</td>
                                <td className="p-4 text-gray-600">Rs. {book.price}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${book.stock > 10 ? 'bg-green-100 text-green-800' : book.stock > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                                        {book.stock}
                                    </span>
                                </td>
                                <td className="p-4">
                                    <div className="flex gap-2">
                                        <button onClick={() => handleEdit(book)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition"><FaEdit /></button>
                                        <button onClick={() => handleDelete(book.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-full transition"><FaTrash /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <AnimatePresence>
                {isModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
                    >
                        <motion.div
                            initial={{ y: 50, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 50, opacity: 0 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                        >
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
                                <h2 className="text-2xl font-bold text-gray-800">{currentBook.id ? 'Edit Book' : 'Add New Book'}</h2>
                                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><FaTimes size={24} /></button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Title</label>
                                        <input
                                            ref={titleRef}
                                            type="text"
                                            required
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                            value={currentBook.title || ''}
                                            onChange={e => setCurrentBook({ ...currentBook, title: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Author</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                            value={currentBook.author || ''}
                                            onChange={e => setCurrentBook({ ...currentBook, author: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Price</label>
                                        <input
                                            type="number"
                                            required
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                            value={currentBook.price || ''}
                                            onChange={e => setCurrentBook({ ...currentBook, price: Number(e.target.value) })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Discount Price</label>
                                        <input
                                            type="number"
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                            value={currentBook.discountPrice || ''}
                                            onChange={e => setCurrentBook({ ...currentBook, discountPrice: Number(e.target.value) })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Stock</label>
                                        <input
                                            type="number"
                                            required
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                            value={currentBook.stock || ''}
                                            onChange={e => setCurrentBook({ ...currentBook, stock: Number(e.target.value) })}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
                                    <select
                                        required
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                        value={currentBook.categoryId || ''}
                                        onChange={e => setCurrentBook({ ...currentBook, categoryId: Number(e.target.value) })}
                                    >
                                        <option value="">Select Category</option>
                                        {categories.map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                                    <textarea
                                        required
                                        rows={4}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                        value={currentBook.description || ''}
                                        onChange={e => setCurrentBook({ ...currentBook, description: e.target.value })}
                                    ></textarea>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Cover Image</label>
                                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center text-gray-500 hover:border-indigo-500 transition cursor-pointer relative bg-gray-50">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                className="absolute inset-0 opacity-0 cursor-pointer"
                                                onChange={e => setCoverImageFile(e.target.files ? e.target.files[0] : null)}
                                            />
                                            <FaUpload className="mb-2" size={20} />
                                            <span className="text-sm">{coverImageFile ? coverImageFile.name : (currentBook.coverImage ? 'Change Image' : 'Upload Image')}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Preview PDF (Optional)</label>
                                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center text-gray-500 hover:border-indigo-500 transition cursor-pointer relative bg-gray-50">
                                            <input
                                                type="file"
                                                accept="application/pdf"
                                                className="absolute inset-0 opacity-0 cursor-pointer"
                                                onChange={e => setPdfFile(e.target.files ? e.target.files[0] : null)}
                                            />
                                            <FaFilePdf className="mb-2" size={20} />
                                            <span className="text-sm">{pdfFile ? pdfFile.name : (currentBook.previewPdf ? 'Change PDF' : 'Upload PDF')}</span>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-indigo-700 transition-all"
                                >
                                    {loading ? 'Saving...' : 'Save Book'}
                                </button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminBooks;
