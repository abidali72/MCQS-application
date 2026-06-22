import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import './../../styles/courses.css';

const CourseEnrollments = () => {
    const { user } = useAuth();
    const { id } = useParams();
    const [course, setCourse] = useState(null);
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const token = user?.token;

            const [courseRes, enrollmentsRes] = await Promise.all([
                axios.get(`http://localhost:5000/api/courses/${id}`),
                axios.get(`http://localhost:5000/api/courses/${id}/enrollments`, {
                    headers: { Authorization: `Bearer ${token}` },
                }),
            ]);

            setCourse(courseRes.data);
            setEnrollments(enrollmentsRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
            alert('Failed to load enrollment data');
        } finally {
            setLoading(false);
        }
    };

    const exportToCSV = () => {
        const csvContent = [
            ['Name', 'Email', 'Enrolled At', 'Status', 'Progress', 'Payment Status'],
            ...enrollments.map(e => [
                e.user?.name || 'N/A',
                e.user?.email || 'N/A',
                new Date(e.enrolledAt).toLocaleDateString(),
                e.status,
                `${e.progress}%`,
                e.payment?.paymentStatus || 'Free',
            ]),
        ]
            .map(row => row.join(','))
            .join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `course-${id}-enrollments.csv`;
        a.click();
    };

    if (loading) {
        return (
            <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading enrollment data...</p>
            </div>
        );
    }

    return (
        <div className="enrollments-page">
            <div className="page-header">
                <div>
                    <Link to="/admin/courses" className="back-link">
                        ← Back to Courses
                    </Link>
                    <h1>Course Enrollments</h1>
                    <h2>{course?.title}</h2>
                </div>
                <button onClick={exportToCSV} className="btn btn-secondary">
                    📊 Export to CSV
                </button>
            </div>

            <div className="enrollments-stats">
                <div className="stat-card">
                    <h3>{enrollments.length}</h3>
                    <p>Total Enrollments</p>
                </div>
                <div className="stat-card">
                    <h3>{enrollments.filter(e => e.status === 'active').length}</h3>
                    <p>Active Students</p>
                </div>
                <div className="stat-card">
                    <h3>{enrollments.filter(e => e.status === 'completed').length}</h3>
                    <p>Completed</p>
                </div>
                <div className="stat-card">
                    <h3>{Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length) || 0}%</h3>
                    <p>Avg Progress</p>
                </div>
            </div>

            {enrollments.length === 0 ? (
                <div className="empty-state">
                    <h3>No enrollments yet</h3>
                    <p>Students will appear here once they enroll in this course</p>
                </div>
            ) : (
                <div className="enrollments-table-container">
                    <table className="enrollments-table">
                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Enrolled</th>
                                <th>Status</th>
                                <th>Progress</th>
                                <th>Payment</th>
                                <th>Last Access</th>
                            </tr>
                        </thead>
                        <tbody>
                            {enrollments.map(enrollment => (
                                <tr key={enrollment.id}>
                                    <td className="student-info">
                                        <div className="student-details">
                                            <strong>{enrollment.user?.name || 'Unknown'}</strong>
                                            <span className="email">{enrollment.user?.email}</span>
                                        </div>
                                    </td>
                                    <td>{new Date(enrollment.enrolledAt).toLocaleDateString()}</td>
                                    <td>
                                        <span className={`status-badge ${enrollment.status}`}>
                                            {enrollment.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="progress-bar-container">
                                            <div
                                                className="progress-bar"
                                                style={{ width: `${enrollment.progress}%` }}
                                            >
                                                {enrollment.progress}%
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        {enrollment.payment ? (
                                            <div className="payment-info">
                                                <span className={`payment-badge ${enrollment.payment.paymentStatus}`}>
                                                    ${enrollment.payment.amount}
                                                </span>
                                                <span className="payment-status">{enrollment.payment.paymentStatus}</span>
                                            </div>
                                        ) : (
                                            <span className="payment-badge free">FREE</span>
                                        )}
                                    </td>
                                    <td>
                                        {enrollment.lastAccessedAt
                                            ? new Date(enrollment.lastAccessedAt).toLocaleDateString()
                                            : 'Never'
                                        }
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default CourseEnrollments;
