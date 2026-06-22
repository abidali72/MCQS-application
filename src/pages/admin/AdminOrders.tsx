import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { FaChevronDown, FaChevronUp, FaBoxOpen } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

interface OrderItem {
    id: number;
    bookId: number;
    quantity: number;
    priceAtPurchase: number;
    Book: {
        title: string;
        coverImage: string;
    };
}

interface Order {
    id: number;
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    totalAmount: number;
    status: string;
    paymentMethod: string;
    createdAt: string;
    items: OrderItem[];
}

const AdminOrders: React.FC = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [expandedOrder, setExpandedOrder] = useState<number | null>(null);

    const fetchOrders = async () => {
        try {
            const token = user?.token;
            const res = await axios.get('http://localhost:5000/api/orders', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setOrders(res.data);
        } catch (error) {
            console.error('Error fetching orders', error);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const updateStatus = async (id: number, status: string) => {
        try {
            const token = user?.token;
            await axios.put(`http://localhost:5000/api/orders/${id}/status`, { status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchOrders();
        } catch (error) {
            console.error('Error updating status', error);
            alert('Failed to update status');
        }
    };

    const toggleExpand = (id: number) => {
        setExpandedOrder(expandedOrder === id ? null : id);
    };

    return (
        <div className="p-8 bg-gray-50 min-h-screen font-sans">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Order Management</h1>

            <div className="space-y-6">
                {orders.map(order => (
                    <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-6 flex flex-col md:flex-row justify-between items-center bg-white cursor-pointer hover:bg-gray-50 transition" onClick={() => toggleExpand(order.id)}>
                            <div className="flex-1">
                                <div className="flex items-center gap-4 mb-2">
                                    <span className="text-lg font-bold text-gray-900">#{order.id}</span>
                                    <span className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</span>
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                                        order.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                                            order.status === 'Shipped' ? 'bg-blue-100 text-blue-800' :
                                                'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {order.status}
                                    </span>
                                </div>
                                <div className="text-gray-600">
                                    <span className="font-semibold">{order.fullName}</span> - {order.city}
                                </div>
                            </div>

                            <div className="flex items-center gap-6 mt-4 md:mt-0">
                                <span className="text-xl font-bold text-indigo-600">Rs. {order.totalAmount}</span>
                                {expandedOrder === order.id ? <FaChevronUp className="text-gray-400" /> : <FaChevronDown className="text-gray-400" />}
                            </div>
                        </div>

                        <AnimatePresence>
                            {expandedOrder === order.id && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="border-t border-gray-100 bg-gray-50 p-6"
                                >
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-6">
                                        <div>
                                            <h4 className="font-bold text-gray-800 mb-3">Customer Details</h4>
                                            <p className="text-sm text-gray-600"><span className="font-semibold">Email:</span> {order.email}</p>
                                            <p className="text-sm text-gray-600"><span className="font-semibold">Phone:</span> {order.phone}</p>
                                            <p className="text-sm text-gray-600"><span className="font-semibold">Address:</span> {order.address}</p>
                                            <p className="text-sm text-gray-600"><span className="font-semibold">Payment:</span> {order.paymentMethod}</p>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-800 mb-3">Update Status</h4>
                                            <div className="flex gap-2">
                                                {['Pending', 'Shipped', 'Delivered', 'Cancelled'].map(status => (
                                                    <button
                                                        key={status}
                                                        onClick={() => updateStatus(order.id, status)}
                                                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${order.status === status
                                                            ? 'bg-gray-800 text-white'
                                                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
                                                            }`}
                                                    >
                                                        {status}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><FaBoxOpen /> Order Items</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {order.items.map(item => (
                                            <div key={item.id} className="bg-white p-4 rounded-lg border border-gray-200 flex gap-4 items-center">
                                                <img src={`http://localhost:5000${item.Book?.coverImage}`} alt={item.Book?.title} className="w-12 h-16 object-cover rounded shadow" />
                                                <div>
                                                    <h5 className="font-bold text-gray-900 text-sm">{item.Book?.title || 'Unknown Book'}</h5>
                                                    <p className="text-xs text-gray-500">Qty: {item.quantity} x Rs. {item.priceAtPurchase}</p>
                                                    <p className="text-sm font-semibold text-indigo-600">Total: Rs. {item.quantity * item.priceAtPurchase}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ))}

                {orders.length === 0 && (
                    <div className="text-center py-20 text-gray-500">
                        No orders found.
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminOrders;
