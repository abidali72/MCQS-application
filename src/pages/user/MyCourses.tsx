import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import './../../styles/courses.css';

const MyCourses = () => {
    const { user } = useAuth();
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const navigate = useNavigate();

    useEffect(() => {
        fetchMyCourses();
    }, []);

    const fetchMyCourses = async () => {
        try {
            setLoading(true);
            const token = user?.token;
            const response = await axios.get(
                'http://localhost:5000/api/courses/my/courses',
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setEnrollments(response.data);
        } catch (error) {
            console.error('Error fetching courses:', error);
            if (error.response?.status === 401) {
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    const filteredEnrollments = enrollments.filter(e => {
        if (filter === 'all') return true;
        if (filter === 'active') return e.status === 'active';
        if (filter === 'completed') return e.status === 'completed';
        return true;
    });

    if (loading) {
        return (
            <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading your courses...</p>
            </div>
        );
    }

    return (
        <div className="my-courses">
            <div className="page-header">
                <h1>My Courses</h1>
                <Link to="/user/courses/browse" className="btn btn-primary">
                    Browse More Courses
                </Link>
            </div>

            <div className="course-stats">
                <div className="stat-box">
                    <h3>{enrollments.length}</h3>
                    <p>Enrolled Courses</p>
                </div>
                <div className="stat-box">
                    <h3>{enrollments.filter(e => e.status === 'active').length}</h3>
                    <p>In Progress</p>
                </div>
                <div className="stat-box">
                    <h3>{enrollments.filter(e => e.status === 'completed').length}</h3>
                    <p>Completed</p>
                </div>
                <div className="stat-box">
                    <h3>{Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length) || 0}%</h3>
                    <p>Avg Progress</p>
                </div>
            </div>

            <div className="filter-tabs">
                <button
                    className={filter === 'all' ? 'active' : ''}
                    onClick={() => setFilter('all')}
                >
                    All Courses
                </button>
                <button
                    className={filter === 'active' ? 'active' : ''}
                    onClick={() => setFilter('active')}
                >
                    In Progress
                </button>
                <button
                    className={filter === 'completed' ? 'active' : ''}
                    onClick={() => setFilter('completed')}
                >
                    Completed
                </button>
            </div>

            {filteredEnrollments.length === 0 ? (
                <div className="empty-state">
                    <h3>No courses found</h3>
                    <p>{filter === 'all' ? 'Start learning by enrolling in a course' : `No ${filter} courses`}</p>
                    <Link to="/user/courses/browse" className="btn btn-primary">
                        Explore Courses
                    </Link>
                </div>
            ) : (
                <div className="my-courses-grid">
                    {filteredEnrollments.map(enrollment => (
                        <div key={enrollment.id} className="my-course-card">
                            <div className="course-thumbnail">
                                {enrollment.course?.image ? (
                                    <img
                                        src={`http://localhost:5000${enrollment.course.image}`}
                                        alt={enrollment.course.title}
                                    />
                                ) : (
                                    <div className="placeholder-image">
                                        <span>📚</span>
                                    </div>
                                )}
                                <span className={`status-badge ${enrollment.status}`}>
                                    {enrollment.status}
                                </span>
                            </div>

                            <div className="course-info">
                                <h3>{enrollment.course?.title}</h3>
                                <p className="instructor">
                                    By {enrollment.course?.instructorName || 'Unknown'}
                                </p>

                                <div className="progress-section">
                                    <div className="progress-header">
                                        <span>Progress</span>
                                        <span className="progress-percent">{enrollment.progress}%</span>
                                    </div>
                                    <div className="progress-bar-bg">
                                        <div
                                            className="progress-bar-fill"
                                            style={{ width: `${enrollment.progress}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="course-meta-small">
                                    <span>📅 {new Date(enrollment.enrolledAt).toLocaleDateString()}</span>
                                    {enrollment.lastAccessedAt && (
                                        <span>🕐 Last accessed {new Date(enrollment.lastAccessedAt).toLocaleDateString()}</span>
                                    )}
                                </div>

                                <button
                                    onClick={() => navigate(`/user/courses/${enrollment.course.id}/learn`)}
                                    className="btn btn-continue"
                                >
                                    {enrollment.progress === 0 ? 'Start Learning' : 'Continue Learning'} →
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyCourses;
