import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './../../styles/courses.css';

const CourseBrowse = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        category: '',
        level: '',
        isFree: '',
        search: '',
    });
    const navigate = useNavigate();

    useEffect(() => {
        fetchCourses();
    }, [filters]);

    const fetchCourses = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            params.append('status', 'active'); // Only show active courses
            Object.entries(filters).forEach(([key, value]) => {
                if (value) params.append(key, value);
            });

            const response = await axios.get(`http://localhost:5000/api/courses?${params}`);
            setCourses(response.data);
        } catch (error) {
            console.error('Error fetching courses:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const clearFilters = () => {
        setFilters({ category: '', level: '', isFree: '', search: '' });
    };

    const categories = [...new Set(courses.map(c => c.category))];

    return (
        <div className="course-browse">
            <div className="browse-hero">
                <h1>Explore Our Courses</h1>
                <p>Learn new skills and advance your career with our comprehensive courses</p>
            </div>

            <div className="browse-filters">
                <input
                    type="text"
                    name="search"
                    placeholder="🔍 Search courses..."
                    value={filters.search}
                    onChange={handleFilterChange}
                    className="search-input"
                />

                <select name="category" value={filters.category} onChange={handleFilterChange}>
                    <option value="">All Categories</option>
                    {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                    ))}
                </select>

                <select name="level" value={filters.level} onChange={handleFilterChange}>
                    <option value="">All Levels</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                </select>

                <select name="isFree" value={filters.isFree} onChange={handleFilterChange}>
                    <option value="">All Courses</option>
                    <option value="true">Free Only</option>
                    <option value="false">Paid Only</option>
                </select>

                {(filters.category || filters.level || filters.isFree || filters.search) && (
                    <button onClick={clearFilters} className="btn-clear-filters">
                        Clear All
                    </button>
                )}
            </div>

            {loading ? (
                <div className="courses-grid">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="course-card skeleton">
                            <div className="skeleton-image"></div>
                            <div className="skeleton-content">
                                <div className="skeleton-title"></div>
                                <div className="skeleton-text"></div>
                                <div className="skeleton-text"></div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : courses.length === 0 ? (
                <div className="empty-state">
                    <h3>No courses found</h3>
                    <p>Try adjusting your filters</p>
                </div>
            ) : (
                <div className="courses-grid">
                    {courses.map(course => (
                        <div
                            key={course.id}
                            className="course-card"
                            onClick={() => navigate(`/user/courses/${course.id}`)}
                        >
                            <div className="course-image">
                                {course.image ? (
                                    <img src={`http://localhost:5000${course.image}`} alt={course.title} />
                                ) : (
                                    <div className="placeholder-image">
                                        <span>📚</span>
                                    </div>
                                )}
                                <span className={`price-badge ${course.isFree ? 'free' : 'paid'}`}>
                                    {course.isFree ? 'FREE' : `$${course.price}`}
                                </span>
                                <span className="category-tag">{course.category}</span>
                            </div>

                            <div className="course-content">
                                <h3>{course.title}</h3>
                                <p className="instructor">By {course.instructorName || 'Unknown'}</p>

                                <p className="description">
                                    {course.description.substring(0, 120)}...
                                </p>

                                <div className="course-meta">
                                    <span className="level">{course.level}</span>
                                    <span className="duration">⏱️ {course.duration}h</span>
                                    <span className="enrollments">👥 {course.currentEnrollments || 0}</span>
                                </div>

                                <button className="btn-view-details">
                                    View Details →
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CourseBrowse;
