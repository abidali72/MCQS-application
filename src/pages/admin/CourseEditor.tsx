import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './../../styles/courses.css';

const CourseEditor = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = Boolean(id);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        image: '',
        video: '',
        price: 0,
        category: '',
        enrollmentLimit: '',
        isFree: false,
        instructorName: '',
        duration: 0,
        level: 'beginner',
        syllabus: [],
        requirements: '',
        whatYouWillLearn: [],
        status: 'active',
    });

    const [syllabusInput, setSyllabusInput] = useState({ title: '', duration: '' });
    const [learningInput, setLearningInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [imagePreview, setImagePreview] = useState('');

    useEffect(() => {
        if (isEdit) {
            fetchCourse();
        }
    }, [id]);

    const fetchCourse = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`http://localhost:5000/api/courses/${id}`);
            const course = response.data;
            setFormData({
                ...course,
                enrollmentLimit: course.enrollmentLimit || '',
                syllabus: course.syllabus || [],
                whatYouWillLearn: course.whatYouWillLearn || [],
            });
            if (course.image) {
                setImagePreview(`http://localhost:5000${course.image}`);
            }
        } catch (error) {
            console.error('Error fetching course:', error);
            alert('Failed to load course');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value,
        });

        if (name === 'isFree' && checked) {
            setFormData(prev => ({ ...prev, price: 0 }));
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                setImagePreview(result);
            };
            reader.readAsDataURL(file);
            // In a real implementation, you'd upload this to the server
            // For now we use the file name as a placeholder path or the base64 string
            // setFormData({ ...formData, image: /uploads/courses/${file.name} }); 
            // Better to use the base64 for preview until upload is implemented
            setFormData({ ...formData, image: `/uploads/courses/${file.name}` });
        }
    };

    const addSyllabusItem = () => {
        if (syllabusInput.title && syllabusInput.duration) {
            setFormData({
                ...formData,
                syllabus: [...formData.syllabus, syllabusInput],
            });
            setSyllabusInput({ title: '', duration: '' });
        }
    };

    const removeSyllabusItem = (index) => {
        setFormData({
            ...formData,
            syllabus: formData.syllabus.filter((_, i) => i !== index),
        });
    };

    const addLearningItem = () => {
        if (learningInput.trim()) {
            setFormData({
                ...formData,
                whatYouWillLearn: [...formData.whatYouWillLearn, learningInput.trim()],
            });
            setLearningInput('');
        }
    };

    const removeLearningItem = (index) => {
        setFormData({
            ...formData,
            whatYouWillLearn: formData.whatYouWillLearn.filter((_, i) => i !== index),
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title || !formData.description || !formData.category) {
            alert('Please fill in all required fields');
            return;
        }

        try {
            setLoading(true);
            const storedUser = JSON.parse(localStorage.getItem('muka_user') || '{}');
            const token = storedUser.token;

            const submitData = {
                ...formData,
                price: formData.isFree ? 0 : (parseFloat(String(formData.price)) || 0),
                duration: parseInt(String(formData.duration)) || 0,
                enrollmentLimit: formData.enrollmentLimit ? parseInt(String(formData.enrollmentLimit)) : null,
            };

            if (isEdit) {
                await axios.put(
                    `http://localhost:5000/api/courses/${id}`,
                    submitData,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                // navigate will handle the redirect, no need for alert that interrupts flow often
                // but user asked for "success message".
                alert('Course updated successfully! Redirecting...');
            } else {
                await axios.post(
                    'http://localhost:5000/api/courses',
                    submitData,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                alert('Course created successfully! Redirecting...');
            }

            navigate('/admin/courses');
        } catch (error) {
            console.error('Error saving course:', error);
            const msg = error.response?.data?.message || 'Failed to save course. Please check your network or login status.';
            alert(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="course-editor">
            <div className="editor-header">
                <h1>{isEdit ? 'Edit Course' : 'Create New Course'}</h1>
                <Link to="/admin/courses" className="btn btn-secondary">
                    ← Back to Courses
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="course-form">
                <div className="form-section">
                    <h3>Basic Information</h3>

                    <div className="form-group">
                        <label>Title *</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            required
                            placeholder="Enter course title"
                        />
                    </div>

                    <div className="form-group">
                        <label>Description *</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                            rows={5}
                            placeholder="Enter detailed course description"
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Category *</label>
                            <input
                                type="text"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                required
                                placeholder="e.g., Web Development"
                            />
                        </div>

                        <div className="form-group">
                            <label>Instructor Name</label>
                            <input
                                type="text"
                                name="instructorName"
                                value={formData.instructorName}
                                onChange={handleChange}
                                placeholder="Enter instructor name"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Level</label>
                            <select name="level" value={formData.level} onChange={handleChange}>
                                <option value="beginner">Beginner</option>
                                <option value="intermediate">Intermediate</option>
                                <option value="advanced">Advanced</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Duration (hours)</label>
                            <input
                                type="number"
                                name="duration"
                                value={formData.duration}
                                onChange={handleChange}
                                min="0"
                            />
                        </div>

                        <div className="form-group">
                            <label>Status</label>
                            <select name="status" value={formData.status} onChange={handleChange}>
                                <option value="active">Active</option>
                                <option value="draft">Draft</option>
                                <option value="archived">Archived</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="form-section">
                    <h3>Pricing & Enrollment</h3>

                    <div className="form-group checkbox-group">
                        <label>
                            <input
                                type="checkbox"
                                name="isFree"
                                checked={formData.isFree}
                                onChange={handleChange}
                            />
                            This is a free course
                        </label>
                    </div>

                    {!formData.isFree && (
                        <div className="form-group">
                            <label>Price ($)</label>
                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>Enrollment Limit</label>
                        <input
                            type="number"
                            name="enrollmentLimit"
                            value={formData.enrollmentLimit}
                            onChange={handleChange}
                            min="0"
                            placeholder="Leave empty for unlimited"
                        />
                    </div>
                </div>

                <div className="form-section">
                    <h3>Course Media</h3>

                    <div className="form-group">
                        <label>Course Image</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                        />
                        {imagePreview && (
                            <div className="image-preview">
                                <img src={imagePreview} alt="Course preview" />
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label>Course Video URL</label>
                        <input
                            type="text"
                            name="video"
                            value={formData.video}
                            onChange={handleChange}
                            placeholder="Enter video URL or path"
                        />
                    </div>
                </div>

                <div className="form-section">
                    <h3>Syllabus</h3>

                    <div className="syllabus-builder">
                        <div className="form-row">
                            <input
                                type="text"
                                placeholder="Section title"
                                value={syllabusInput.title}
                                onChange={(e) => setSyllabusInput({ ...syllabusInput, title: e.target.value })}
                            />
                            <input
                                type="text"
                                placeholder="Duration (e.g., 2 hours)"
                                value={syllabusInput.duration}
                                onChange={(e) => setSyllabusInput({ ...syllabusInput, duration: e.target.value })}
                            />
                            <button type="button" onClick={addSyllabusItem} className="btn btn-small">
                                + Add
                            </button>
                        </div>

                        <ul className="syllabus-list">
                            {formData.syllabus.map((item, index) => (
                                <li key={index}>
                                    <span>{item.title} - {item.duration}</span>
                                    <button type="button" onClick={() => removeSyllabusItem(index)} className="btn-remove">
                                        ×
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="form-section">
                    <h3>What You Will Learn</h3>

                    <div className="learning-builder">
                        <div className="form-row">
                            <input
                                type="text"
                                placeholder="Add a learning outcome"
                                value={learningInput}
                                onChange={(e) => setLearningInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addLearningItem())}
                            />
                            <button type="button" onClick={addLearningItem} className="btn btn-small">
                                + Add
                            </button>
                        </div>

                        <ul className="learning-list">
                            {(formData.whatYouWillLearn || []).map((item, index) => (
                                <li key={index}>
                                    <span>✓ {item}</span>
                                    <button type="button" onClick={() => removeLearningItem(index)} className="btn-remove">
                                        ×
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="form-section">
                    <h3>Requirements</h3>
                    <div className="form-group">
                        <textarea
                            name="requirements"
                            value={formData.requirements}
                            onChange={handleChange}
                            rows={3}
                            placeholder="Enter course requirements or prerequisites"
                        />
                    </div>
                </div>

                <div className="form-actions">
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Saving...' : (isEdit ? 'Update Course' : 'Create Course')}
                    </button>
                    <Link to="/admin/courses" className="btn btn-secondary">
                        Cancel
                    </Link>
                </div>
            </form>
        </div>
    );
};

export default CourseEditor;
