import express from 'express';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';

const router = express.Router();

// 1. Create a Post
router.post('/', async (req, res) => {
    try {
        const { userId, content } = req.body;
        const newPost = await Post.create({ user: userId, content });
        const populatedPost = await newPost.populate('user', 'username avatar');
        res.status(201).json(populatedPost);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 2. Get All Posts (Feed) with Comments nested inline!
router.get('/', async (req, res) => {
    try {
        const posts = await Post.find()
            .populate('user', 'username avatar')
            .sort({ createdAt: -1 })
            .lean();

        // Loop through and attach comments to each post
        for (let post of posts) {
            post.comments = await Comment.find({ post: post._id })
                .populate('user', 'username avatar')
                .sort({ createdAt: 1 });
        }

        res.json(posts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 3. Like / Unlike Toggle
router.post('/:id/like', async (req, res) => {
    try {
        const { userId } = req.body;
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: "Post not found" });

        if (post.likes.includes(userId)) {
            post.likes = post.likes.filter(id => id.toString() !== userId);
        } else {
            post.likes.push(userId);
        }
        await post.save();
        res.json(post);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 4. Create a Comment on a Post
router.post('/:id/comment', async (req, res) => {
    try {
        const { userId, content } = req.body;
        const newComment = await Comment.create({ post: req.params.id, user: userId, content });
        const populatedComment = await newComment.populate('user', 'username avatar');
        res.status(201).json(populatedComment);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;