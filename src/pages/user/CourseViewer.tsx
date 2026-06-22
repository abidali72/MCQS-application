import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import './../../styles/courses.css';

const CourseViewer = () => {
    const { user } = useAuth();
    const { id } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [enrollment, setEnrollment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentSection, setCurrentSection] = useState(0);

    useEffect(() => {
        fetchCourseContent();
    }, [id]);

    const fetchCourseContent = async () => {
        try {
            setLoading(true);
            const token = user?.token;
            const response = await axios.get(
                `http://localhost:5000/api/courses/${id}/content`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setCourse(response.data.course);
            setEnrollment(response.data.enrollment);
        } catch (error) {
            console.error('Error fetching course content:', error);
            if (error.response?.status === 403) {
                alert('You must be enrolled to access this course');
                navigate(`/user/courses/${id}`);
            }
        } finally {
            setLoading(false);
        }
    };

    const updateProgress = async (newProgress) => {
        try {
            const token = user?.token;
            await axios.put(
                `http://localhost:5000/api/courses/${id}/progress`,
                { progress: newProgress },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setEnrollment({ ...enrollment, progress: newProgress });
        } catch (error) {
            console.error('Error updating progress:', error);
        }
    };

    const handleSectionComplete = () => {
        const newProgress = Math.min(100, Math.round(((currentSection + 1) / (course.syllabus?.length || 1)) * 100));
        updateProgress(newProgress);

        if (currentSection < (course.syllabus?.length || 0) - 1) {
            setCurrentSection(currentSection + 1);
        }
    };

    if (loading) {
        return (
            <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading course content...</p>
            </div>
        );
    }

    if (!course) {
        return <div className="empty-state"><h3>Course not found</h3></div>;
    }

    return (
        <div className="course-viewer">
            <div className="viewer-header">
                <button onClick={() => navigate('/user/my-courses')} className="btn-back">
                    ← My Courses
                </button>
                <h1>{course.title}</h1>
                <div className="header-progress">
                    <span>{enrollment?.progress || 0}% Complete</span>
                    <div className="mini-progress-bar">
                        <div
                            className="mini-progress-fill"
                            style={{ width: `${enrollment?.progress || 0}%` }}
                        />
                    </div>
                </div>
            </div>

            <div className="viewer-content">
                <div className="video-section">
                    <div className="video-player">
                        {course.video ? (
                            <video controls className="course-video">
                                <source src={course.video} type="video/mp4" />
                                Your browser does not support video playback.
                            </video>
                        ) : (
                            <div className="video-placeholder">
                                <p>📹 Video content coming soon</p>
                                <p className="subtitle">Continue with written materials below</p>
                            </div>
                        )}
                    </div>

                    <div className="content-area">
                        <h2>
                            {(() => {
                                const syllabusList = Array.isArray(course.syllabus)
                                    ? course.syllabus
                                    : (typeof course.syllabus === 'string' ? JSON.parse(course.syllabus || '[]') : []);

                                return syllabusList[currentSection]
                                    ? syllabusList[currentSection].title
                                    : 'Introduction';
                            })()}
                        </h2>
                        <p className="content-description">{course.description}</p>

                        <div className="content-body">
                            <h3>Key Concepts</h3>
                            {course.whatYouWillLearn && course.whatYouWillLearn.length > 0 && (
                                <ul className="key-concepts">
                                    {(course.whatYouWillLearn || []).map((item, index) => (
                                        <li key={index}>{item}</li>
                                    ))}
                                </ul>
                            )}

                            <div className="section-actions">
                                <button
                                    onClick={handleSectionComplete}
                                    className="btn btn-primary"
                                >
                                    {currentSection === (course.syllabus?.length || 0) - 1
                                        ? 'Complete Course'
                                        : 'Mark as Complete & Next Section'
                                    }
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="viewer-sidebar">
                    <div className="sidebar-section">
                        <h3>Course Content</h3>
                        <div className="syllabus-nav">
                            {(() => {
                                const syllabusList = Array.isArray(course.syllabus)
                                    ? course.syllabus
                                    : (typeof course.syllabus === 'string' ? JSON.parse(course.syllabus || '[]') : []);

                                return syllabusList.length > 0 ? (
                                    syllabusList.map((item, index) => (
                                        <div
                                            key={index}
                                            className={`syllabus-item ${index === currentSection ? 'active' : ''} ${index <= currentSection ? 'accessible' : 'locked'}`}
                                            onClick={() => index <= currentSection && setCurrentSection(index)}
                                        >
                                            <span className="item-number">{index + 1}</span>
                                            <div className="item-details">
                                                <strong>{item.title}</strong>
                                                <span className="item-duration">{item.duration}</span>
                                            </div>
                                            {index < currentSection && <span className="checkmark">✓</span>}
                                            {index > currentSection && <span className="lock">🔒</span>}
                                        </div>
                                    ))
                                ) : (
                                    <p>No syllabus available</p>
                                );
                            })()}
                        </div>
                    </div>

                    <div className="sidebar-section">
                        <h3>Course Resources</h3>
                        <p className="resources-placeholder">
                            📚 Additional resources and materials will be available here
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CourseViewer;
