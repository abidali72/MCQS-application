import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import './../../styles/courses.css';

const PaymentSuccess = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const courseId = searchParams.get('courseId');

    useEffect(() => {
        // Confetti animation would go here
    }, []);

    return (
        <div className="payment-success">
            <div className="success-container">
                <div className="success-animation">
                    <div className="checkmark-circle">
                        <div className="checkmark">✓</div>
                    </div>
                </div>

                <h1>Payment Successful!</h1>
                <p className="success-message">
                    Congratulations! You've successfully enrolled in the course.
                </p>

                <div className="success-details">
                    <div className="detail-item">
                        <span className="icon">📧</span>
                        <p>A confirmation email has been sent to your inbox</p>
                    </div>
                    <div className="detail-item">
                        <span className="icon">🎓</span>
                        <p>You can now access all course materials</p>
                    </div>
                    <div className="detail-item">
                        <span className="icon">📱</span>
                        <p>Learn at your own pace, anytime, anywhere</p>
                    </div>
                </div>

                <div className="success-actions">
                    <button
                        onClick={() => navigate(`/user/courses/${courseId}/learn`)}
                        className="btn btn-primary btn-large"
                    >
                        Start Learning Now →
                    </button>
                    <button
                        onClick={() => navigate('/user/my-courses')}
                        className="btn btn-secondary"
                    >
                        Go to My Courses
                    </button>
                </div>

                <div className="receipt-section">
                    <p className="receipt-note">
                        Need a receipt? Check your email or visit your account settings
                    </p>
                </div>
            </div>
        </div>
    );
};

export default PaymentSuccess;
