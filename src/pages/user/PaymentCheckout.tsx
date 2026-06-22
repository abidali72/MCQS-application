import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import './../../styles/courses.css';

// Initialize Stripe (replace with your publishable key)
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_dummy_key');

const CheckoutForm = ({ course, onSuccess }) => {
    const { user } = useAuth();
    const stripe = useStripe();
    const elements = useElements();
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!stripe || !elements) {
            return;
        }

        setProcessing(true);
        setError(null);

        try {
            // Create payment intent
            const token = user?.token;
            const response = await axios.post(
                `http://localhost:5000/api/courses/${course.id}/purchase`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const { clientSecret, paymentId } = response.data;

            // Confirm payment with Stripe
            const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                },
            });

            if (stripeError) {
                setError(stripeError.message);
                setProcessing(false);
                return;
            }

            // Verify payment on backend
            await axios.post(
                'http://localhost:5000/api/courses/payment/verify',
                {
                    paymentIntentId: paymentIntent.id,
                    paymentId: paymentId,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            onSuccess();
        } catch (err) {
            console.error('Payment error:', err);
            setError(err.response?.data?.message || 'Payment failed. Please try again.');
            setProcessing(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="checkout-form">
            <div className="card-element-container">
                <label>Card Details</label>
                <CardElement
                    options={{
                        style: {
                            base: {
                                fontSize: '16px',
                                color: '#424770',
                                '::placeholder': {
                                    color: '#aab7c4',
                                },
                            },
                            invalid: {
                                color: '#9e2146',
                            },
                        },
                    }}
                />
            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <button
                type="submit"
                disabled={!stripe || processing}
                className="btn btn-primary btn-large"
            >
                {processing ? 'Processing...' : `Pay $${course.price}`}
            </button>

            <div style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '20px' }}>
                <button
                    type="button"
                    onClick={async () => {
                        if (window.confirm('Use Mock Payment (Test Mode)?')) {
                            setProcessing(true);
                            try {
                                const token = user?.token;
                                const response = await axios.post(
                                    `http://localhost:5000/api/courses/${course.id}/purchase`,
                                    { paymentMethod: 'mock' },
                                    { headers: { Authorization: `Bearer ${token}` } }
                                );
                                if (response.data.paymentId) {
                                    onSuccess();
                                }
                            } catch (err) {
                                console.error(err);
                                setError('Mock payment failed');
                                setProcessing(false);
                            }
                        }
                    }}
                    className="btn btn-secondary"
                    style={{ width: '100%', background: '#f8f9fa', color: '#333', border: '1px solid #ddd' }}
                >
                    Test Mode: Pay Instantly (Mock)
                </button>
            </div>

            <p className="payment-security">
                🔒 Payments are secure and encrypted
            </p>
        </form>
    );
};

const PaymentCheckout = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCourse();
    }, [id]);

    const fetchCourse = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`http://localhost:5000/api/courses/${id}`);
            setCourse(response.data);

            if (response.data.isFree) {
                alert('This is a free course!');
                navigate(`/user/courses/${id}`);
            }

            if (response.data.isEnrolled) {
                alert('You are already enrolled in this course!');
                navigate(`/user/courses/${id}/learn`);
            }
        } catch (error) {
            console.error('Error fetching course:', error);
            alert('Failed to load course details');
        } finally {
            setLoading(false);
        }
    };

    const handlePaymentSuccess = () => {
        navigate(`/user/courses/payment/success?courseId=${id}`);
    };

    if (loading) {
        return (
            <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading checkout...</p>
            </div>
        );
    }

    if (!course) {
        return <div className="empty-state"><h3>Course not found</h3></div>;
    }

    return (
        <div className="payment-checkout">
            <div className="checkout-container">
                <div className="checkout-content">
                    <h1>Complete Your Purchase</h1>

                    <div className="course-summary">
                        <h2>Course Details</h2>
                        <div className="summary-row">
                            <strong>{course.title}</strong>
                        </div>
                        <div className="summary-row">
                            <span>Instructor:</span>
                            <span>{course.instructorName || 'Unknown'}</span>
                        </div>
                        <div className="summary-row">
                            <span>Duration:</span>
                            <span>{course.duration} hours</span>
                        </div>
                        <div className="summary-row">
                            <span>Level:</span>
                            <span>{course.level}</span>
                        </div>

                        <div className="price-summary">
                            <div className="summary-row total">
                                <strong>Total:</strong>
                                <strong className="price">${course.price}</strong>
                            </div>
                        </div>
                    </div>

                    <div className="payment-form-section">
                        <h2>Payment Information</h2>
                        <Elements stripe={stripePromise}>
                            <CheckoutForm course={course} onSuccess={handlePaymentSuccess} />
                        </Elements>
                    </div>

                    <div className="test-card-info">
                        <p><strong>Test Card Numbers:</strong></p>
                        <p>Success: 4242 4242 4242 4242</p>
                        <p>Use any future date for expiry and any 3 digits for CVC</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentCheckout;
