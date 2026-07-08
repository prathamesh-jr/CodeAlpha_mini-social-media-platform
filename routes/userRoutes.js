import express from 'express';
import User from '../models/User.js';

const router = express.Router();

// 1. Create a User Profile
router.post('/', async (req, res) => {
    try {
        const { username, bio, avatar } = req.body;
        const userExists = await User.findOne({ username });
        if (userExists) return res.status(400).json({ message: "Username already taken" });

        const newUser = await User.create({ username, bio, avatar });
        res.status(201).json(newUser);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 2. Get All Users (Useful for a user directory sidebar!)
router.get('/', async (req, res) => {
    try {
        const users = await User.find().select('-followers -following');
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 3. Follow / Unfollow a User Toggle
router.post('/:id/follow', async (req, res) => {
    try {
        const { currentUserId } = req.body; // In real apps, this comes from auth tokens
        const userToFollow = await User.findById(req.params.id);
        const currentUser = await User.findById(currentUserId);

        if (!userToFollow || !currentUser) return res.status(404).json({ message: "User not found" });
        if (req.params.id === currentUserId) return res.status(400).json({ message: "You cannot follow yourself" });

        if (userToFollow.followers.includes(currentUserId)) {
            // Already following -> Unfollow
            userToFollow.followers = userToFollow.followers.filter(id => id.toString() !== currentUserId);
            currentUser.following = currentUser.following.filter(id => id.toString() !== req.params.id);
            await userToFollow.save();
            await currentUser.save();
            return res.json({ message: "Unfollowed successfully", userToFollow });
        } else {
            // Not following -> Follow
            userToFollow.followers.push(currentUserId);
            currentUser.following.push(req.params.id);
            await userToFollow.save();
            await currentUser.save();
            return res.json({ message: "Followed successfully", userToFollow });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;