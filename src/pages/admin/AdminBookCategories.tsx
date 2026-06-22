import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { FaPlus, FaEdit, FaTrash, FaTimes, FaUpload } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

interface BookCategory {
    id: number;
    name: string;
    description: string;
    image: string;
}

const AdminBookCategories: React.FC = () => {
    const { user } = useAuth();
    const [categories, setCategories] = useState<BookCategory[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentCategory, setCurrentCategory] = useState<Partial<BookCategory>>({});
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);

    const fetchCategories = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/book-categories');
            setCategories(res.data);
        } catch (error) {
            console.error('Error fetching categories', error);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleDelete = async (id: number) => {
        if (window.confirm('Are you sure you want to delete this category?')) {
            try {
                const token = user?.token;
                await axios.delete(`http://localhost:5000/api/book-categories/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                fetchCategories();
            } catch (error) {
                console.error('Error deleting category', error);
                alert('Failed to delete category');
            }
        }
    };

    const handleEdit = (category: BookCategory) => {
        setCurrentCategory(category);
        setImageFile(null);
        setIsModalOpen(true);
    };

    const handleAdd = () => {
        setCurrentCategory({});
        setImageFile(null);
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData();
        formData.append('name', currentCategory.name || '');
        formData.append('description', currentCategory.description || '');

        if (imageFile) {
            formData.append('image', imageFile);
        }

        try {
            const token = user?.token;
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            };

            if (currentCategory.id) {
                await axios.put(`http://localhost:5000/api/book-categories/${currentCategory.id}`, formData, config);
            } else {
                await axios.post('http://localhost:5000/api/book-categories', formData, config);
            }

            setIsModalOpen(false);
            fetchCategories();
        } catch (error) {
            console.error('Error saving category', error);
            alert('Failed to save category');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 bg-gray-50 min-h-screen font-sans">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Category Management</h1>
                <button
                    onClick={handleAdd}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-full flex items-center gap-2 shadow-lg hover:bg-indigo-700 transition"
                >
                    <FaPlus /> Add New Category
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map(category => (
                    <div key={category.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
                        <div className="h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
                            {category.image ? (
                                <img src={`http://localhost:5000${category.image}`} alt={category.name} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-gray-400">No Image</span>
                            )}
                        </div>
                        <div className="p-6 flex-grow">
                            <h3 className="text-xl font-bold text-gray-900 mb-2">{category.name}</h3>
                            <p className="text-gray-600 text-sm line-clamp-2">{category.description}</p>
                        </div>
                        <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-2">
                            <button onClick={() => handleEdit(category)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition"><FaEdit /></button>
                            <button onClick={() => handleDelete(category.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-full transition"><FaTrash /></button>
                        </div>
                    </div>
                ))}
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
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg"
                        >
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h2 className="text-2xl font-bold text-gray-800">{currentCategory.id ? 'Edit Category' : 'Add New Category'}</h2>
                                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><FaTimes size={24} /></button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Name</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                        value={currentCategory.name || ''}
                                        onChange={e => setCurrentCategory({ ...currentCategory, name: e.target.value })}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                                    <textarea
                                        rows={3}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                        value={currentCategory.description || ''}
                                        onChange={e => setCurrentCategory({ ...currentCategory, description: e.target.value })}
                                    ></textarea>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Image</label>
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center text-gray-500 hover:border-indigo-500 transition cursor-pointer relative bg-gray-50">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                            onChange={e => setImageFile(e.target.files ? e.target.files[0] : null)}
                                        />
                                        <FaUpload className="mb-2" size={20} />
                                        <span className="text-sm">{imageFile ? imageFile.name : (currentCategory.image ? 'Change Image' : 'Upload Image')}</span>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-indigo-700 transition-all"
                                >
                                    {loading ? 'Saving...' : 'Save Category'}
                                </button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminBookCategories;
