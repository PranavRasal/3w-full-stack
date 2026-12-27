import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Plus, Search, Sparkles } from 'lucide-react';
import { api } from './api/client';
import { useAuth } from './context/AuthContext';
import Header from './components/Header';
import FilterTabs from './components/FilterTabs';
import PostCard from './components/PostCard';
import BottomNav from './components/BottomNav';
import AuthModal from './components/AuthModal';
import CreatePostModal from './components/CreatePostModal';
import CommentsModal from './components/CommentsModal';
import LikesModal from './components/LikesModal';
import ProfileModal from './components/ProfileModal';
import ImageLightbox from './components/ImageLightbox';
import DesktopSidebar from './components/DesktopSidebar';
import HomeView from './components/HomeView';
import TasksView from './components/TasksView';
import LeaderboardView from './components/LeaderboardView';
import ChatView from './components/ChatView';
import Toast from './components/Toast';

const PAGE_LIMIT = 8;

export default function App() {
  const { user, isAuthenticated, updateUser } = useAuth();

  // Navigation & Filter State
  const [activeTab, setActiveTab] = useState('social');
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Feed & Pagination State
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0, hasMore: false });
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [feedError, setFeedError] = useState('');

  // Modals & Overlays
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [activeCommentsPostId, setActiveCommentsPostId] = useState(null);
  const [activeLikesPostId, setActiveLikesPostId] = useState(null);
  const [lightboxImage, setLightboxImage] = useState('');
  const [toast, setToast] = useState(null);

  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  // Debounce search query so API calls stay lightweight
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput.trim()), 320);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch paginated feed from backend
  const fetchPosts = useCallback(
    async ({ targetPage = 1, append = false } = {}) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoadingFeed(true);
        setFeedError('');
      }

      try {
        const res = await api.getPosts({
          filter: activeFilter,
          page: targetPage,
          limit: PAGE_LIMIT,
          search: debouncedSearch,
        });

        setPosts((prev) => {
          if (!append) return res.posts || [];
          const seen = new Set(prev.map((p) => p._id));
          const uniqueNew = (res.posts || []).filter((p) => !seen.has(p._id));
          return [...prev, ...uniqueNew];
        });
        setPage(targetPage);
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0, hasMore: false });
      } catch (err) {
        setFeedError(err.message || 'Unable to load posts right now.');
      } finally {
        setLoadingFeed(false);
        setLoadingMore(false);
      }
    },
    [activeFilter, debouncedSearch]
  );

  // Reload feed when filter, search, or authenticated user changes
  useEffect(() => {
    fetchPosts({ targetPage: 1, append: false });
  }, [fetchPosts, user?.id]);

  // Keep a single updated post in sync in local state
  const replacePostInFeed = useCallback((updatedPost) => {
    setPosts((prev) => prev.map((item) => (item._id === updatedPost._id ? updatedPost : item)));
  }, []);

  // Create Post handler
  async function handleCreatePost(payload) {
    const res = await api.createPost(payload);
    setPosts((prev) => [res.post, ...prev]);
    setPagination((prev) => ({ ...prev, total: (prev.total || 0) + 1 }));
    if (res.user) updateUser(res.user);
    setActiveTab('social');
    showToast(res.message || 'Post published! +10 Pts');
  }

  // Delete Post handler
  async function handleDeletePost(postId) {
    try {
      await api.deletePost(postId);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
      setPagination((prev) => ({ ...prev, total: Math.max(0, (prev.total || 1) - 1) }));
      showToast('Post deleted.');
    } catch (err) {
      showToast(err.message || 'Failed to delete post.', 'error');
    }
  }

  // Optimistic Like / Unlike handler (instant UI reflection!)
  async function handleToggleLike(postId) {
    if (!isAuthenticated) {
      showToast('Please sign in to like posts.', 'error');
      setAuthModalOpen(true);
      return;
    }

    let snapshot = null;
    setPosts((prev) =>
      prev.map((post) => {
        if (post._id !== postId) return post;
        snapshot = post;
        const alreadyLiked = post.isLiked;
        const nextLikes = alreadyLiked
          ? (post.likes || []).filter((l) => l.username !== user.username)
          : [
              ...(post.likes || []),
              {
                userId: user.id,
                username: user.username,
                displayName: user.displayName,
                avatar: user.avatar || '',
                likedAt: new Date().toISOString(),
              },
            ];
        return {
          ...post,
          isLiked: !alreadyLiked,
          likes: nextLikes,
          likedByUsernames: nextLikes.map((l) => l.username),
          likesCount: nextLikes.length,
        };
      })
    );

    try {
      const res = await api.toggleLike(postId);
      replacePostInFeed(res.post);
      if (res.user) updateUser(res.user);
      showToast(res.message);
    } catch (err) {
      if (snapshot) replacePostInFeed(snapshot);
      showToast(err.message || 'Could not update like.', 'error');
    }
  }

  // Add Comment handler (instant update with server-confirmed doc)
  async function handleAddComment(postId, text) {
    const res = await api.addComment(postId, text);
    replacePostInFeed(res.post);
    if (res.user) updateUser(res.user);
    showToast(res.message || 'Comment added! +5 Pts');
  }

  // Delete Comment handler
  async function handleDeleteComment(postId, commentId) {
    try {
      const res = await api.deleteComment(postId, commentId);
      replacePostInFeed(res.post);
      showToast('Comment removed.');
    } catch (err) {
      showToast(err.message || 'Could not delete comment.', 'error');
    }
  }

  // Share Post handler
  async function handleSharePost(post) {
    const url = `${window.location.origin}/#post-${post._id}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      // Clipboard might be blocked on insecure context
    }

    try {
      const res = await api.sharePost(post._id);
      replacePostInFeed(res.post);
      if (res.user) updateUser(res.user);
      showToast(res.message || 'Post link copied!');
    } catch {
      showToast('Post link copied!');
    }
  }

  // Follow / Unfollow creator handler
  async function handleToggleFollow(targetUsername) {
    if (!isAuthenticated) {
      showToast('Please sign in to follow creators.', 'error');
      setAuthModalOpen(true);
      return;
    }

    try {
      const res = await api.toggleFollow(targetUsername);
      if (res.user) updateUser(res.user);
      setPosts((prev) =>
        prev.map((post) =>
          post.authorUsername === targetUsername
            ? { ...post, isFollowingAuthor: res.isFollowing }
            : post
        )
      );
      showToast(res.message);
    } catch (err) {
      showToast(err.message || 'Could not update follow status.', 'error');
    }
  }

  function handleFabClick() {
    if (!isAuthenticated) {
      showToast('Sign in to create your first post.', 'error');
      setAuthModalOpen(true);
      return;
    }
    setCreateModalOpen(true);
  }

  const activeCommentsPost = posts.find((p) => p._id === activeCommentsPostId) || null;
  const activeLikesPost = posts.find((p) => p._id === activeLikesPostId) || null;

  return (
    <div className="app-wrapper">
      <div className="app-layout">
        {/* Main Mobile-First Column matching TaskPlanet Screenshot */}
        <main className="app-main-column">
          <Header
            activeTab={activeTab}
            onOpenAuth={() => setAuthModalOpen(true)}
            onOpenProfile={() => setProfileModalOpen(true)}
          />

          {activeTab === 'social' && (
            <>
              <FilterTabs
                activeFilter={activeFilter}
                onChange={(nextFilter) => setActiveFilter(nextFilter)}
              />

              <div className="feed-toolbar">
                <div className="search-box">
                  <Search size={15} color="var(--text-muted)" />
                  <input
                    type="text"
                    placeholder="Search posts or @username..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                  />
                </div>

                <button
                  type="button"
                  className="compose-inline-btn"
                  onClick={handleFabClick}
                >
                  <Plus size={15} />
                  <span>Post</span>
                </button>
              </div>

              {loadingFeed ? (
                <div className="feed-list">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="skeleton-card">
                      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <div className="skeleton-circle" />
                        <div style={{ flex: 1 }}>
                          <div className="skeleton-line" style={{ width: '48%', height: 14 }} />
                          <div className="skeleton-line" style={{ width: '28%', height: 11, marginTop: 8 }} />
                        </div>
                      </div>
                      <div className="skeleton-line" style={{ width: '85%', height: 15, marginTop: 16 }} />
                      <div className="skeleton-line" style={{ width: '100%', height: 34, marginTop: 16, borderRadius: 10 }} />
                    </div>
                  ))}
                </div>
              ) : feedError ? (
                <div className="empty-state">
                  <h3>Couldn&apos;t load the feed</h3>
                  <p>{feedError}</p>
                  <button
                    type="button"
                    className="follow-btn"
                    style={{ marginTop: 14, padding: '8px 18px' }}
                    onClick={() => fetchPosts({ targetPage: 1, append: false })}
                  >
                    Try Again
                  </button>
                </div>
              ) : posts.length === 0 ? (
                <div className="empty-state">
                  <Sparkles size={32} color="var(--accent-blue-bright)" style={{ margin: '0 auto' }} />
                  <h3>No posts yet</h3>
                  <p>
                    {debouncedSearch
                      ? `No results matching "${debouncedSearch}".`
                      : 'Be the first to share a text update or photo with the community!'}
                  </p>
                  <button
                    type="button"
                    className="follow-btn"
                    style={{ marginTop: 14, padding: '9px 20px' }}
                    onClick={handleFabClick}
                  >
                    Create First Post
                  </button>
                </div>
              ) : (
                <>
                  <div className="feed-list">
                    {posts.map((post) => (
                      <PostCard
                        key={post._id}
                        post={post}
                        onLike={handleToggleLike}
                        onOpenComments={(p) => setActiveCommentsPostId(p._id)}
                        onOpenLikes={(p) => setActiveLikesPostId(p._id)}
                        onShare={handleSharePost}
                        onFollow={handleToggleFollow}
                        onDelete={handleDeletePost}
                        onOpenImage={(url) => setLightboxImage(url)}
                      />
                    ))}
                  </div>

                  {/* Pagination Footer */}
                  <div className="load-more-wrap">
                    {pagination.hasMore ? (
                      <button
                        type="button"
                        className="load-more-btn"
                        disabled={loadingMore}
                        onClick={() => fetchPosts({ targetPage: page + 1, append: true })}
                      >
                        {loadingMore ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                            <Loader2 size={16} className="spin" />
                            Loading more posts...
                          </span>
                        ) : (
                          `Load More Posts (${pagination.total - posts.length} remaining)`
                        )}
                      </button>
                    ) : null}
                    <div className="pagination-meta">
                      Showing {posts.length} of {pagination.total} posts • Page {pagination.page} of{' '}
                      {pagination.totalPages}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {activeTab === 'home' && (
            <HomeView
              onGoSocial={() => setActiveTab('social')}
              onGoTasks={() => setActiveTab('tasks')}
              onGoLeaderboard={() => setActiveTab('leaderboard')}
              onOpenAuth={() => setAuthModalOpen(true)}
              onOpenCreate={handleFabClick}
            />
          )}

          {activeTab === 'tasks' && (
            <TasksView
              onGoSocial={() => setActiveTab('social')}
              onOpenAuth={() => setAuthModalOpen(true)}
            />
          )}

          {activeTab === 'leaderboard' && <LeaderboardView onFollow={handleToggleFollow} />}

          {activeTab === 'chat' && <ChatView onGoSocial={() => setActiveTab('social')} />}

          {/* Floating Create Post Button on Social tab */}
          {activeTab === 'social' && (
            <button
              type="button"
              className="fab-btn"
              onClick={handleFabClick}
              aria-label="Create new post"
              title="Create new post"
            >
              <Plus size={26} strokeWidth={2.5} />
            </button>
          )}

          <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
        </main>

        {/* Optional Desktop Side Panel */}
        <DesktopSidebar
          onOpenAuth={() => setAuthModalOpen(true)}
          onOpenCreate={handleFabClick}
          onOpenProfile={() => setProfileModalOpen(true)}
          onGoLeaderboard={() => setActiveTab('leaderboard')}
        />
      </div>

      {/* Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

      <CreatePostModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreatePost}
      />

      <CommentsModal
        post={activeCommentsPost}
        onClose={() => setActiveCommentsPostId(null)}
        onAddComment={handleAddComment}
        onDeleteComment={handleDeleteComment}
        onRequireAuth={() => {
          setActiveCommentsPostId(null);
          setAuthModalOpen(true);
        }}
      />

      <LikesModal post={activeLikesPost} onClose={() => setActiveLikesPostId(null)} />

      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        onSaved={(msg) => showToast(msg)}
        onLoggedOut={(msg) => showToast(msg)}
      />

      <ImageLightbox imageUrl={lightboxImage} onClose={() => setLightboxImage('')} />

      <Toast toast={toast} />
    </div>
  );
}
