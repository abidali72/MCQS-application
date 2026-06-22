const Announcement = require('../models/Announcement');
const User = require('../models/User');
const Notification = require('../models/Notification');


// @desc    Create new announcement
// @route   POST /api/announcements
// @access  Private/Admin
// @desc    Create new announcement
// @route   POST /api/announcements
// @access  Private/Admin
const createAnnouncement = async (req, res) => {
    try {
        const { title, description, priority, isActive } = req.body;

        // Handle image upload
        let imageUrl = null;
        if (req.file) {
            imageUrl = `/uploads/${req.file.filename}`;
        } else if (req.body.imageUrl) {
            imageUrl = req.body.imageUrl;
        }

        if (!title || !description) {
            return res.status(400).json({ message: 'Title and description are required' });
        }

        const announcement = await Announcement.create({
            title,
            description,
            imageUrl,
            priority: priority || 0,
            isActive: isActive !== undefined ? isActive === 'true' || isActive === true : true,
            createdBy: req.user.id
        });

        // Auto-create notifications for all users
        // Note: For large user bases, this should be a background job
        const users = await User.findAll({ attributes: ['id'] });
        const notifications = users.map(user => ({
            userId: user.id,
            type: 'announcement',
            title: 'New Announcement: ' + title,
            message: description.substring(0, 50) + '...',
            referenceId: announcement.id
        }));

        if (notifications.length > 0) {
            await Notification.bulkCreate(notifications);
        }

        res.status(201).json(announcement);
    } catch (error) {
        console.error('Error creating announcement:', error);
        res.status(500).json({ message: 'Error creating announcement', error: error.message });
    }
};

// @desc    Update announcement
// @route   PUT /api/announcements/:id
// @access  Private/Admin
const updateAnnouncement = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, priority, isActive } = req.body;

        const announcement = await Announcement.findByPk(id);

        if (!announcement) {
            return res.status(404).json({ message: 'Announcement not found' });
        }

        // Update fields
        if (title) announcement.title = title;
        if (description) announcement.description = description;

        // Handle image update
        if (req.file) {
            announcement.imageUrl = `/uploads/${req.file.filename}`;
        } else if (req.body.imageUrl !== undefined) {
            // Only update if explicitly provided (allows clearing if needed, though usually handled by file)
            // If imageUrl is sent as string (e.g. existing url), keep it.
            announcement.imageUrl = req.body.imageUrl;
        }

        if (priority !== undefined) announcement.priority = priority;
        if (isActive !== undefined) announcement.isActive = isActive === 'true' || isActive === true;

        await announcement.save();

        res.json(announcement);
    } catch (error) {
        console.error('Error updating announcement:', error);
        res.status(500).json({ message: 'Error updating announcement', error: error.message });
    }
};

// @desc    Delete announcement
// @route   DELETE /api/announcements/:id
// @access  Private/Admin
const deleteAnnouncement = async (req, res) => {
    try {
        const { id } = req.params;

        const announcement = await Announcement.findByPk(id);

        if (!announcement) {
            return res.status(404).json({ message: 'Announcement not found' });
        }

        await announcement.destroy();

        res.json({ message: 'Announcement deleted successfully' });
    } catch (error) {
        console.error('Error deleting announcement:', error);
        res.status(500).json({ message: 'Error deleting announcement', error: error.message });
    }
};

// @desc    Get all announcements (Admin view - includes inactive)
// @route   GET /api/announcements/admin
// @access  Private/Admin
const getAllAnnouncements = async (req, res) => {
    try {
        const announcements = await Announcement.findAll({
            include: [{
                model: User,
                attributes: ['id', 'name', 'email']
            }],
            order: [
                ['priority', 'DESC'],
                ['publishDate', 'DESC']
            ]
        });

        res.json(announcements);
    } catch (error) {
        console.error('Error fetching all announcements:', error);
        res.status(500).json({ message: 'Error fetching announcements', error: error.message });
    }
};

// @desc    Get active announcements (Public view)
// @route   GET /api/announcements
// @access  Public
const getActiveAnnouncements = async (req, res) => {
    try {
        const announcements = await Announcement.findAll({
            where: { isActive: true },
            include: [{
                model: User,
                attributes: ['name']
            }],
            order: [
                ['priority', 'DESC'],
                ['publishDate', 'DESC']
            ]
        });

        res.json(announcements);
    } catch (error) {
        console.error('Error fetching active announcements:', error);
        res.status(500).json({ message: 'Error fetching announcements', error: error.message });
    }
};

module.exports = {
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    getAllAnnouncements,
    getActiveAnnouncements
};
