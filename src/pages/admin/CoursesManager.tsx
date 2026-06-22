import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './../../styles/courses.css';

const CoursesManager = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        category: '',
        status: '',
        isFree: '',
        search: '',
    });

    useEffect(() => {
        fetchCourses();
    }, [filters]);

    const fetchCourses = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => {
                if (value) params.append(key, value);
            });

            const response = await axios.get(`http://localhost:5000/api/courses?${params}`);
            setCourses(response.data);
        } catch (error) {
            console.error('Error fetching courses:', error);
            // Show the actual error from the backend to help debugging
            const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
            // Only alert if it's not a generic network error on simple load, to avoid spamming
            if (courses.length === 0) {
                // alert(`Failed to fetch courses: ${errorMessage}`);
                console.log(`Failed to fetch courses: ${errorMessage}`);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, e) => {
        if (e) e.stopPropagation();
        console.log('Delete clicked for id:', id);

        if (!window.confirm('Are you sure you want to delete this course?')) {
            return;
        }

        try {
            const storedUser = JSON.parse(localStorage.getItem('muka_user') || '{}');
            const token = storedUser.token;
            await axios.delete(`http://localhost:5000/api/courses/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            alert('Course deleted successfully');
            fetchCourses();
        } catch (error) {
            console.error('Error deleting course:', error);
            alert(error.response?.data?.message || 'Failed to delete course');
        }
    };

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const clearFilters = () => {
        setFilters({ category: '', status: '', isFree: '', search: '' });
    };

    const categories = [...new Set(courses.map(c => c.category))];

    return (
        <div className="courses-manager">
            <div className="manager-header">
                <h1>Course Management</h1>
                <Link to="/admin/courses/new" className="btn btn-primary">
                    + Add New Course
                </Link>
            </div>

            <div className="filters-section">
                <input
                    type="text"
                    name="search"
                    placeholder="Search courses..."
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

                <select name="status" value={filters.status} onChange={handleFilterChange}>
                    <option value="">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                </select>

                <select name="isFree" value={filters.isFree} onChange={handleFilterChange}>
                    <option value="">All Types</option>
                    <option value="true">Free</option>
                    <option value="false">Paid</option>
                </select>

                <button onClick={clearFilters} className="btn btn-secondary">
                    Clear Filters
                </button>
            </div>

            {loading ? (
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Loading courses...</p>
                </div>
            ) : courses.length === 0 ? (
                <div className="empty-state">
                    <h3>No courses found</h3>
                    <p>Create your first course to get started</p>
                    <Link to="/admin/courses/new" className="btn btn-primary">
                        Create Course
                    </Link>
                </div>
            ) : (
                <div className="courses-table-container">
                    <table className="courses-table">
                        <thead>
                            <tr>
                                <th>Course</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Enrollments</th>
                                <th>Status</th>
                                <th>Level</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {courses.map(course => (
                                <tr key={course.id} className="course-row">
                                    <td className="course-info">
                                        <div className="course-details">
                                            <h4>{course.title}</h4>
                                            <p className="instructor">By {course.instructorName || 'Unknown'}</p>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="category-badge">{course.category}</span>
                                    </td>
                                    <td>
                                        {course.isFree ? (
                                            <span className="price-badge free">FREE</span>
                                        ) : (
                                            <span className="price-badge paid">${course.price}</span>
                                        )}
                                    </td>
                                    <td>
                                        <div className="enrollment-info">
                                            <span className="count">{course.currentEnrollments || 0}</span>
                                            {course.enrollmentLimit && (
                                                <span className="limit"> / {course.enrollmentLimit}</span>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`status-badge ${course.status}`}>
                                            {course.status}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="level-badge">{course.level}</span>
                                    </td>
                                    <td className="actions">
                                        <Link
                                            to={`/admin/courses/edit/${course.id}`}
                                            className="btn-icon edit"
                                            title="Edit"
                                        >
                                            ✏️
                                        </Link>
                                        <Link
                                            to={`/admin/courses/${course.id}/enrollments`}
                                            className="btn-icon view"
                                            title="View Enrollments"
                                        >
                                            👥
                                        </Link>
                                        <button
                                            onClick={(e) => handleDelete(course.id, e)}
                                            className="btn-icon delete"
                                            title="Delete"
                                        >
                                            🗑️
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="stats-summary">
                <div className="stat-card">
                    <h3>{courses.length}</h3>
                    <p>Total Courses</p>
                </div>
                <div className="stat-card">
                    <h3>{courses.filter(c => c.isFree).length}</h3>
                    <p>Free Courses</p>
                </div>
                <div className="stat-card">
                    <h3>{courses.filter(c => !c.isFree).length}</h3>
                    <p>Paid Courses</p>
                </div>
                <div className="stat-card">
                    <h3>{courses.reduce((sum, c) => sum + (c.currentEnrollments || 0), 0)}</h3>
                    <p>Total Enrollments</p>
                </div>
            </div>
        </div>
    );
};

export default CoursesManager;
