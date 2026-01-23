const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const jwt = require('jsonwebtoken');

// Middleware: attach user from token if present (non-blocking)
const attachUser = (req, res, next) => {
  const token = req.header('x-auth-token');
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded.user;
  } catch (err) {
    return res.status(401).json({ msg: 'Token is not valid' });
  }
  next();
};

// Create a course
router.post('/', attachUser, async (req, res) => {
  try {
    const newCourse = new Course({
      ...req.body,
      userId: req.user?.id || undefined,
    });
    const course = await newCourse.save();
    res.status(201).json(course);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Get courses (scoped to user when token is provided)
router.get('/', attachUser, async (req, res) => {
  try {
    const query = req.user?.id ? { userId: req.user.id } : {};
    const courses = await Course.find(query).sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Delete a course (requires token + ownership)
router.delete('/:id', attachUser, async (req, res) => {
  if (!req.user?.id) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }

  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ msg: 'Course not found' });

    if (course.userId?.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    await course.deleteOne();
    res.json({ msg: 'Course removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
