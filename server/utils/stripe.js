const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_dummy_key');

/**
 * Create a payment intent for course purchase
 * @param {number} amount - Amount in cents (multiply by 100)
 * @param {string} currency - Currency code (default: 'usd')
 * @param {object} metadata - Additional metadata to attach
 * @returns {Promise<object>} Payment intent object
 */
const createPaymentIntent = async (amount, currency = 'usd', metadata = {}) => {
    try {
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // Convert to cents
            currency,
            metadata,
            automatic_payment_methods: {
                enabled: true,
            },
        });
        return paymentIntent;
    } catch (error) {
        console.error('Stripe payment intent creation error:', error);
        throw error;
    }
};

/**
 * Verify a payment intent
 * @param {string} paymentIntentId - Payment Intent ID
 * @returns {Promise<object>} Payment intent object
 */
const verifyPaymentIntent = async (paymentIntentId) => {
    try {
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
        return paymentIntent;
    } catch (error) {
        console.error('Stripe payment verification error:', error);
        throw error;
    }
};

/**
 * Create a refund for a payment
 * @param {string} paymentIntentId - Payment Intent ID to refund
 * @param {number} amount - Amount to refund (optional, defaults to full refund)
 * @returns {Promise<object>} Refund object
 */
const createRefund = async (paymentIntentId, amount = null) => {
    try {
        const refundData = { payment_intent: paymentIntentId };
        if (amount) {
            refundData.amount = Math.round(amount * 100);
        }
        const refund = await stripe.refunds.create(refundData);
        return refund;
    } catch (error) {
        console.error('Stripe refund creation error:', error);
        throw error;
    }
};

/**
 * Verify webhook signature
 * @param {string} payload - Raw request body
 * @param {string} signature - Stripe signature header
 * @returns {object} Verified event object
 */
const verifyWebhookSignature = (payload, signature) => {
    try {
        const event = stripe.webhooks.constructEvent(
            payload,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET
        );
        return event;
    } catch (error) {
        console.error('Webhook signature verification failed:', error);
        throw error;
    }
};

module.exports = {
    createPaymentIntent,
    verifyPaymentIntent,
    createRefund,
    verifyWebhookSignature,
    stripeInstance: stripe,
};
