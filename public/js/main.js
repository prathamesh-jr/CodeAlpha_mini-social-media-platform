const API_URL = 'http://localhost:5000/api';

// Application Local State (Keeps track of who is currently active)
let currentUser = null;

// DOM Element Selectors
const profileForm = document.getElementById('profile-form');
const usernameInput = document.getElementById('username-input');
const bioInput = document.getElementById('bio-input');
const currentAvatar = document.getElementById('current-avatar');
const currentUsername = document.getElementById('current-username');
const currentBio = document.getElementById('current-bio');

const postForm = document.getElementById('post-form');
const postInput = document.getElementById('post-input');
const postBtn = document.getElementById('post-btn');
const feedStream = document.getElementById('feed-stream');
const usersDirectory = document.getElementById('users-directory');

// --- INITIAL CONFIGURATION ---
window.addEventListener('DOMContentLoaded', () => {
    loadFeed();
    loadUsersDirectory();
});

// --- PROFILE SETUP & STATE MANAGEMENT ---
profileForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = usernameInput.value.trim();
    const bio = bioInput.value.trim();

    try {
        const response = await fetch(`${API_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, bio })
        });

        const data = await response.json();
        
        if (!response.ok) {
            // If user already exists, let's just pretend we switched to them for testing convenience
            alert("Profile switching simulated!");
            simulateUserLogin(username);
        } else {
            setActiveUser(data);
        }
        
        profileForm.reset();
    } catch (err) {
        console.error("Profile configuration error:", err);
    }
});

// Helper to search and simulate login for existing users
async function simulateUserLogin(username) {
    const res = await fetch(`${API_URL}/users`);
    const users = await res.json();
    const found = users.find(u => u.username === username);
    if (found) {
        setActiveUser(found);
    } else {
        alert("Something went wrong initializing profile");
    }
}

function setActiveUser(userObj) {
    currentUser = userObj;
    currentUsername.textContent = `@${userObj.username}`;
    currentBio.textContent = userObj.bio;
    if(userObj.avatar) currentAvatar.src = userObj.avatar;
    
    // Unlock posting access now that we have a user
    postBtn.disabled = false;
    postInput.placeholder = `What's on your mind, ${userObj.username}?`;
    
    loadUsersDirectory(); // Refresh sidebar follow tags
}

// --- POST FEED MANAGEMENT ---
async function loadFeed() {
    try {
        const res = await fetch(`${API_URL}/posts`);
        const posts = await res.json();
        
        if (posts.length === 0) {
            feedStream.innerHTML = '<div class="card"><p style="text-align:center; color:var(--text-muted);">The feed is completely empty. Be the first to say hello!</p></div>';
            return;
        }

        feedStream.innerHTML = posts.map(post => {
            const hasLiked = currentUser ? post.likes.includes(currentUser._id) : false;
            
            return `
                <div class="card post-card" data-id="${post._id}">
                    <div class="post-header">
                        <img src="${post.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}" class="post-avatar" alt="User">
                        <div class="post-meta">
                            <h4>@${post.user?.username || 'deleted_user'}</h4>
                            <span>${new Date(post.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                    </div>
                    <div class="post-content">${post.content}</div>
                    
                    <div class="post-actions">
                        <button class="action-btn ${hasLiked ? 'liked' : ''}" onclick="toggleLike('${post._id}')">
                            ❤️ <span class="like-count">${post.likes.length}</span> Likes
                        </button>
                    </div>

                    <div class="comments-section">
                        <div class="comments-list">
                            ${post.comments.map(c => `
                                <div class="comment">
                                    <img src="${c.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}" class="comment-avatar">
                                    <div class="comment-body">
                                        <strong>@${c.user?.username || 'user'}</strong> ${c.content}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        
                        <form class="comment-form" onsubmit="submitComment(event, '${post._id}')">
                            <input type="text" placeholder="Write a comment..." required ${!currentUser ? 'disabled' : ''}>
                            <button type="submit" class="btn btn-accent" ${!currentUser ? 'disabled' : ''}>Send</button>
                        </form>
                    </div>
                </div>
            `;
        }).join('');
    } catch (err) {
        console.error("Error drawing post feed streams:", err);
    }
}

// Publish New Text Post
postForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentUser) return;

    const content = postInput.value.trim();
    try {
        await fetch(`${API_URL}/posts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUser._id, content })
        });
        postInput.value = '';
        loadFeed();
    } catch (err) {
        console.error("Post processing failed:", err);
    }
});

// Toggle Like
window.toggleLike = async (postId) => {
    if (!currentUser) return alert("Please create an active account profile first!");
    
    try {
        await fetch(`${API_URL}/posts/${postId}/like`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUser._id })
        });
        loadFeed();
    } catch (err) {
        console.error(err);
    }
};

// Send Sub-Comment
window.submitComment = async (e, postId) => {
    e.preventDefault();
    if (!currentUser) return;

    const inputField = e.target.querySelector('input');
    const content = inputField.value.trim();

    try {
        await fetch(`${API_URL}/posts/${postId}/comment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUser._id, content })
        });
        inputField.value = '';
        loadFeed();
    } catch (err) {
        console.error(err);
    }
};

// --- GLOBAL SIDEBAR CREATORS DIRECTORY ---
async function loadUsersDirectory() {
    try {
        const res = await fetch(`${API_URL}/users`);
        const users = await res.json();
        
        // Exclude showing ourselves in discovery list
        const displayUsers = currentUser ? users.filter(u => u._id !== currentUser._id) : users;

        if(displayUsers.length === 0) {
            usersDirectory.innerHTML = '<p style="color:var(--text-muted); font-size:0.9rem;">No other creators discovered yet.</p>';
            return;
        }

        usersDirectory.innerHTML = displayUsers.map(user => {
            return `
                <div class="user-row">
                    <div class="user-info">
                        <img src="${user.avatar}">
                        <div>
                            <strong>@${user.username}</strong>
                        </div>
                    </div>
                    <button class="btn btn-primary" onclick="toggleFollow('${user._id}')">
                        Follow Tag
                    </button>
                </div>
            `;
        }).join('');
    } catch (err) {
        console.error(err);
    }
}

// Follow / Unfollow System Toggle
window.toggleFollow = async (userIdToFollow) => {
    if (!currentUser) return alert("Please establish a user profile login identity first!");

    try {
        const res = await fetch(`${API_URL}/users/${userIdToFollow}/follow`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentUserId: currentUser._id })
        });
        const data = await res.json();
        alert(data.message);
        loadUsersDirectory();
    } catch (err) {
        console.error(err);
    }
};