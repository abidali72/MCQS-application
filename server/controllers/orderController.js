const { Order, OrderItem, Book } = require('../models/associations');

// @desc    Create new order
// @route   POST /api/orders
// @access  Public (Guest/User)
const createOrder = async (req, res) => {
    try {
        const {
            orderItems,
            fullName,
            email,
            phone,
            address,
            city,
            postalCode,
            paymentMethod,
            totalAmount,
            userId // Optional
        } = req.body;

        if (orderItems && orderItems.length === 0) {
            res.status(400);
            throw new Error('No order items');
            return;
        }

        const order = await Order.create({
            userId: userId || null,
            fullName,
            email,
            phone,
            address,
            city,
            postalCode,
            paymentMethod,
            totalAmount,
            status: 'Pending'
        });

        for (const item of orderItems) {
            await OrderItem.create({
                orderId: order.id,
                bookId: item.bookId,
                quantity: item.quantity,
                priceAtPurchase: item.price
            });

            // Update stock
            const book = await Book.findByPk(item.bookId);
            if (book) {
                book.stock = book.stock - item.quantity;
                await book.save();
            }
        }

        res.status(201).json(order);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({
            include: [
                {
                    model: OrderItem,
                    as: 'items',
                    include: [Book]
                }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.json(orders);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({
            where: { userId: req.user.id },
            include: [
                {
                    model: OrderItem,
                    as: 'items',
                    include: [Book]
                }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.json(orders);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/deliver
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
    try {
        const order = await Order.findByPk(req.params.id);

        if (order) {
            order.status = req.body.status || order.status;
            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    createOrder,
    getOrders,
    getMyOrders,
    updateOrderStatus
};
