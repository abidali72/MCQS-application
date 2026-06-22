import React from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { FaTrash, FaPlus, FaMinus, FaArrowRight } from 'react-icons/fa';
import { useCart } from '../../context/CartContext';

const Cart: React.FC = () => {
    const { cartItems, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();
    const navigate = useNavigate();

    if (cartItems.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 pt-24 pb-10 px-4 text-center flex flex-col items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white p-10 rounded-2xl shadow-xl max-w-md w-full"
                >
                    <h2 className="text-3xl font-bold text-gray-800 mb-4">Your Cart is Empty</h2>
                    <p className="text-gray-500 mb-8">Looks like you haven't added any books yet.</p>
                    <Link to="/store" className="inline-block bg-indigo-600 text-white px-8 py-3 rounded-full font-bold hover:bg-indigo-700 transition-colors shadow-lg">
                        Start Shopping
                    </Link>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-10 px-4 sm:px-6 lg:px-8 font-sans">
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-8 text-center">Your Shopping Cart</h1>

            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Cart Items List */}
                <div className="lg:col-span-2 space-y-6">
                    {cartItems.map((item) => (
                        <motion.div
                            key={item.bookId}
                            layout
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center gap-6"
                        >
                            <img
                                src={`http://localhost:5000${item.coverImage}`}
                                alt={item.title}
                                className="w-24 h-32 object-cover rounded-lg shadow-md"
                            />

                            <div className="flex-grow text-center sm:text-left">
                                <h3 className="text-xl font-bold text-gray-900 mb-1">{item.title}</h3>
                                <p className="text-gray-500 mb-2">{item.author}</p>
                                <p className="text-indigo-600 font-bold text-lg">Rs. {item.price}</p>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="flex items-center border border-gray-200 rounded-full bg-gray-50">
                                    <button
                                        onClick={() => updateQuantity(item.bookId, item.quantity - 1)}
                                        className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-indigo-600 hover:bg-gray-100 rounded-full transition-colors"
                                    >
                                        <FaMinus size={12} />
                                    </button>
                                    <span className="w-8 text-center font-bold text-gray-900">{item.quantity}</span>
                                    <button
                                        onClick={() => updateQuantity(item.bookId, item.quantity + 1)}
                                        className="w-10 h-10 flex items-center justify-center text-gray-600 hover:text-indigo-600 hover:bg-gray-100 rounded-full transition-colors"
                                    >
                                        <FaPlus size={12} />
                                    </button>
                                </div>
                                <button
                                    onClick={() => removeFromCart(item.bookId)}
                                    className="p-3 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                                    title="Remove item"
                                >
                                    <FaTrash />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Order Summary */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 sticky top-24">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>

                        <div className="space-y-4 mb-6">
                            <div className="flex justify-between text-gray-600">
                                <span>Subtotal</span>
                                <span>Rs. {cartTotal}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Shipping</span>
                                <span className="text-green-600 font-medium">Free</span>
                            </div>
                            <div className="h-px bg-gray-200 my-4"></div>
                            <div className="flex justify-between text-xl font-bold text-gray-900">
                                <span>Total</span>
                                <span>Rs. {cartTotal}</span>
                            </div>
                        </div>

                        <button
                            onClick={() => navigate('/store/checkout')}
                            className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:bg-indigo-700 hover:shadow-xl transition-all flex items-center justify-center gap-2 group"
                        >
                            Proceed to Checkout <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
