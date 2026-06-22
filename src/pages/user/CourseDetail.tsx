import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './../../styles/courses.css';
import { useAuth } from '../../context/AuthContext';

const CourseDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [enrolling, setEnrolling] = useState(false);

    useEffect(() => {
        fetchCourse();
    }, [id]);

    const fetchCourse = async () => {
        try {
            setLoading(true);
            const token = user?.token;
            const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

            const response = await axios.get(`http://localhost:5000/api/courses/${id}`, config);
            setCourse(response.data);
        } catch (error) {
            console.error('Error fetching course:', error);
            alert('Failed to load course details');
        } finally {
            setLoading(false);
        }
    };

    const handleEnroll = async () => {
        if (!user) {
            alert('Please login to enroll in this course');
            navigate('/login');
            return;
        }

        if (course.isFree) {
            try {
                setEnrolling(true);
                const token = user?.token;
                await axios.post(
                    `http://localhost:5000/api/courses/${id}/enroll`,
                    {},
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                alert('Successfully enrolled!');
                fetchCourse(); // Refresh to show enrolled status
            } catch (error) {
                console.error('Error enrolling:', error);
                alert(error.response?.data?.message || 'Failed to enroll');
            } finally {
                setEnrolling(false);
            }
        } else {
            // Redirect to checkout for paid courses
            navigate(`/user/courses/${id}/checkout`);
        }
    };

    const handleGoToCourse = () => {
        navigate(`/user/courses/${id}/learn`);
    };

    if (loading) {
        return (
            <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading course details...</p>
            </div>
        );
    }

    if (!course) {
        return (
            <div className="empty-state">
                <h3>Course not found</h3>
            </div>
        );
    }

    const isEnrolled = course.isEnrolled;
    const isEnrollmentFull = course.enrollmentLimit && course.currentEnrollments >= course.enrollmentLimit;

    return (
        <div className="course-detail">
            <div className="course-header">
                <div className="header-content">
                    <div className="breadcrumb">
                        <a onClick={() => navigate('/user/courses/browse')}>Courses</a>
                        <span>›</span>
                        <span>{course.category}</span>
                    </div>
                    <h1>{course.title}</h1>
                    <p className="subtitle">{course.description}</p>

                    <div className="header-meta">
                        <span className="instructor">👨‍🏫 {course.instructorName || 'Unknown'}</span>
                        <span className="rating">⭐ 4.8 (1,234 reviews)</span>
                        <span className="students">👥 {course.currentEnrollments || 0} students</span>
                    </div>

                    <div className="header-actions">
                        {isEnrolled ? (
                            <button onClick={handleGoToCourse} className="btn btn-primary btn-large">
                                Continue Learning →
                            </button>
                        ) : isEnrollmentFull ? (
                            <button className="btn btn-disabled btn-large" disabled>
                                Enrollment Full
                            </button>
                        ) : (
                            <button
                                onClick={handleEnroll}
                                className="btn btn-primary btn-large"
                                disabled={enrolling}
                            >
                                {enrolling ? 'Enrolling...' : (course.isFree ? 'Enroll for Free' : `Enroll Now - $${course.price}`)}
                            </button>
                        )}
                    </div>
                </div>

                <div className="header-image">
                    {course.image ? (
                        <img src={`http://localhost:5000${course.image}`} alt={course.title} />
                    ) : (
                        <div className="placeholder-image-large">
                            <span>📚</span>
                        </div>
                    )}
                    {!course.isFree && (
                        <div className="price-overlay">
                            <span className="price">${course.price}</span>
                        </div>
                    )}
                </div>
            </div>

            <div className="course-body">
                <div className="course-main">
                    <section className="what-you-learn">
                        <h2>What You'll Learn</h2>
                        <div className="learning-grid">
                            {Array.isArray(course.whatYouWillLearn) && course.whatYouWillLearn.length > 0 ? (
                                course.whatYouWillLearn.map((item, index) => (
                                    <div key={index} className="learning-item">
                                        <span className="check">✓</span>
                                        <span>{item}</span>
                                    </div>
                                ))
                            ) : (
                                <p>No learning objectives specified</p>
                            )}
                        </div>
                    </section>

                    <section className="course-content-section">
                        <h2>Course Content</h2>
                        <div className="syllabus">
                            {(() => {
                                const syllabusList = Array.isArray(course.syllabus)
                                    ? course.syllabus
                                    : (typeof course.syllabus === 'string' ? JSON.parse(course.syllabus || '[]') : []);

                                return syllabusList.length > 0 ? (
                                    <ul>
                                        {syllabusList.map((item, index) => (
                                            <li key={index}>
                                                <span className="section-number">{index + 1}</span>
                                                <div className="section-info">
                                                    <strong>{item.title}</strong>
                                                    <span className="duration">{item.duration}</span>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p>Syllabus coming soon</p>
                                );
                            })()}
                        </div>
                    </section>

                    <section className="requirements-section">
                        <h2>Requirements</h2>
                        <p>{course.requirements || 'No specific requirements'}</p>
                    </section>

                    <section className="description-section">
                        <h2>About This Course</h2>
                        <p>{course.description}</p>
                    </section>
                </div>

                <div className="course-sidebar">
                    <div className="sidebar-card">
                        <h3>Course Info</h3>
                        <div className="info-item">
                            <span className="label">Level</span>
                            <span className="value">{course.level}</span>
                        </div>
                        <div className="info-item">
                            <span className="label">Duration</span>
                            <span className="value">{course.duration} hours</span>
                        </div>
                        <div className="info-item">
                            <span className="label">Enrolled</span>
                            <span className="value">{course.currentEnrollments || 0} students</span>
                        </div>
                        {course.enrollmentLimit && (
                            <div className="info-item">
                                <span className="label">Spots Left</span>
                                <span className="value">
                                    {course.enrollmentLimit - (course.currentEnrollments || 0)}
                                </span>
                            </div>
                        )}
                        <div className="info-item">
                            <span className="label">Category</span>
                            <span className="value">{course.category}</span>
                        </div>
                    </div>

                    {isEnrolled && (
                        <div className="sidebar-card progress-card">
                            <h3>Your Progress</h3>
                            <div className="progress-circle">
                                <span className="progress-percent">{course.progress || 0}%</span>
                            </div>
                            <p className="progress-status">
                                {course.enrollmentStatus === 'completed' ? 'Completed' : 'In Progress'}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CourseDetail;
