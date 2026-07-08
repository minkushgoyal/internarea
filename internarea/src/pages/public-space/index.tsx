import { API_URL } from "@/config/api";
import { selectuser } from "@/Feature/Userslice";
import axios from "axios";
import {
  Heart,
  ImageIcon,
  Loader2,
  MessageCircle,
  Send,
  Share2,
  UserPlus,
  Video,
} from "lucide-react";
import React, { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

type MediaType = "image" | "video" | "";

type PublicUser = {
  uid?: string;
  name?: string;
  email?: string;
  photo?: string;
};

type Comment = {
  _id: string;
  userId: string;
  userName?: string;
  userPhoto?: string;
  comment: string;
  createdAt: string;
};

type Post = {
  _id: string;
  userId: string;
  userName?: string;
  userPhoto?: string;
  caption: string;
  mediaUrl?: string;
  mediaType?: MediaType;
  likes: string[];
  comments: Comment[];
  shares: number;
  createdAt: string;
};

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error || fallback;
  }

  return fallback;
};

const PublicSpace = () => {
  const user = useSelector(selectuser) as PublicUser | null;
  const currentUserId = user?.uid || user?.email || "";

  const [posts, setPosts] = useState<Post[]>([]);
  const [caption, setCaption] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState<MediaType>("");
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [friendId, setFriendId] = useState("");
  const [friendCount, setFriendCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isPosting, setIsPosting] = useState(false);
  const [isAddingFriend, setIsAddingFriend] = useState(false);
  const [error, setError] = useState("");

  const postLimitLabel = useMemo(() => {
    if (!user) return "Sign in to post";
    if (friendCount === 0) return "You need at least 1 friend to post";
    if (friendCount > 10) return "Unlimited posts today";
    return `${friendCount} post${friendCount > 1 ? "s" : ""} per day`;
  }, [friendCount, user]);

  const fetchPosts = async () => {
    try {
      setError("");
      const res = await axios.get(`${API_URL}/public/posts`);
      setPosts(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error(error);
      setError("Unable to load public posts.");
    }
  };

  const fetchFriendCount = async () => {
    if (!currentUserId) {
      setFriendCount(0);
      return;
    }

    try {
      const res = await axios.get(
        `${API_URL}/public/friends/${encodeURIComponent(currentUserId)}/count`
      );
      setFriendCount(res.data.friendCount || 0);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const loadPage = async () => {
      try {
        setIsLoading(true);
        await Promise.all([fetchPosts(), fetchFriendCount()]);
      } finally {
        setIsLoading(false);
      }
    };

    loadPage();
  }, [currentUserId]);

  const handleMediaChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");

    if (!isImage && !isVideo) {
      toast.error("Please upload an image or video file.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setMediaUrl(String(reader.result || ""));
      setMediaType(isImage ? "image" : "video");
    };
    reader.onerror = () => toast.error("Unable to read selected media.");
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setCaption("");
    setMediaUrl("");
    setMediaType("");
  };

  const handleCreatePost = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!user || !currentUserId) {
      toast.error("Please sign in before posting.");
      return;
    }

    if (!caption.trim() && !mediaUrl) {
      toast.error("Add a caption or upload media.");
      return;
    }

    try {
      setIsPosting(true);
      await axios.post(`${API_URL}/public/posts`, {
        userId: currentUserId,
        userName: user.name,
        userPhoto: user.photo,
        caption,
        mediaUrl,
        mediaType,
      });
      toast.success("Post uploaded successfully.");
      resetForm();
      await Promise.all([fetchPosts(), fetchFriendCount()]);
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to create post."));
    } finally {
      setIsPosting(false);
    }
  };

  const handleAddFriend = async () => {
    if (!user || !currentUserId) {
      toast.error("Please sign in before adding friends.");
      return;
    }

    if (!friendId.trim()) {
      toast.error("Enter a friend ID.");
      return;
    }

    try {
      setIsAddingFriend(true);
      const res = await axios.post(`${API_URL}/public/friends`, {
        userId: currentUserId,
        friendId: friendId.trim(),
      });
      setFriendCount(res.data.friendCount || 0);
      setFriendId("");
      toast.success("Friend added.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to add friend."));
    } finally {
      setIsAddingFriend(false);
    }
  };

  const handleLike = async (postId: string) => {
    if (!user || !currentUserId) {
      toast.error("Please sign in to like posts.");
      return;
    }

    try {
      const res = await axios.post(`${API_URL}/public/posts/${postId}/like`, {
        userId: currentUserId,
      });

      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === postId ? { ...post, likes: res.data.likes || [] } : post
        )
      );
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to update like."));
    }
  };

  const handleComment = async (postId: string) => {
    if (!user || !currentUserId) {
      toast.error("Please sign in to comment.");
      return;
    }

    const comment = commentInputs[postId]?.trim();
    if (!comment) {
      toast.error("Write a comment first.");
      return;
    }

    try {
      const res = await axios.post(`${API_URL}/public/posts/${postId}/comment`, {
        userId: currentUserId,
        userName: user.name,
        userPhoto: user.photo,
        comment,
      });

      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === postId
            ? { ...post, comments: [res.data, ...(post.comments || [])] }
            : post
        )
      );
      setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to add comment."));
    }
  };

  const handleShare = async (postId: string) => {
    try {
      const res = await axios.post(`${API_URL}/public/posts/${postId}/share`);
      const shareUrl = `${window.location.origin}/public-space?post=${postId}`;

      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      }

      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post._id === postId ? { ...post, shares: res.data.shares || 0 } : post
        )
      );
      toast.success("Share link copied.");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to share post."));
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Public Space</h1>
          <p className="mt-2 text-gray-600">
            Share updates, images, and videos with the InterArea community.
          </p>
        </div>

        <section className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 mb-8">
          <form
            onSubmit={handleCreatePost}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
          >
            <div className="flex items-center gap-3 mb-5">
              {user?.photo ? (
                <img
                  src={user.photo}
                  alt={user.name || "User"}
                  className="h-11 w-11 rounded-full object-cover"
                />
              ) : (
                <div className="h-11 w-11 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold">
                  {user?.name?.[0] || "U"}
                </div>
              )}
              <div>
                <p className="font-semibold text-gray-900">
                  {user?.name || "Guest user"}
                </p>
                <p className="text-sm text-gray-500">{postLimitLabel}</p>
              </div>
            </div>

            <textarea
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              placeholder="What's happening in your learning journey?"
              className="w-full min-h-28 resize-y rounded-xl border border-gray-200 text-gray-900 p-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={!user || isPosting}
            />

            {mediaUrl && (
              <div className="mt-4 rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                {mediaType === "image" ? (
                  <img src={mediaUrl} alt="Post preview" className="w-full max-h-96 object-contain" />
                ) : (
                  <video src={mediaUrl} controls className="w-full max-h-96" />
                )}
              </div>
            )}

            <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <label className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-gray-700 cursor-pointer hover:bg-gray-50">
                {mediaType === "video" ? (
                  <Video className="h-5 w-5 text-purple-600" />
                ) : (
                  <ImageIcon className="h-5 w-5 text-blue-600" />
                )}
                Upload image/video
                <input
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={handleMediaChange}
                  disabled={!user || isPosting}
                />
              </label>

              <button
                type="submit"
                disabled={!user || isPosting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-white font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPosting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
                Post
              </button>
            </div>
          </form>

          <aside className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 h-fit">
            <div className="flex items-center gap-3 mb-4">
              <UserPlus className="h-6 w-6 text-blue-600" />
              <div>
                <h2 className="font-semibold text-gray-900">Friend system</h2>
                <p className="text-sm text-gray-500">{friendCount} friends</p>
              </div>
            </div>

            <p className="text-sm text-gray-600 mb-4">
              Posting limits are based on your friend count. Add a friend ID to
              unlock posting.
            </p>

            <input
              value={friendId}
              onChange={(event) => setFriendId(event.target.value)}
              placeholder="Friend user ID or email"
              className="w-full rounded-lg border border-gray-200 text-gray-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={!user || isAddingFriend}
            />
            <button
              type="button"
              onClick={handleAddFriend}
              disabled={!user || isAddingFriend}
              className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-white hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAddingFriend && <Loader2 className="h-4 w-4 animate-spin" />}
              Add Friend
            </button>
          </aside>
        </section>

        <section className="space-y-5">
          {isLoading && (
            <div className="bg-white rounded-2xl shadow-sm p-10 flex items-center justify-center text-gray-600">
              <Loader2 className="h-6 w-6 animate-spin mr-2 text-blue-600" />
              Loading public space...
            </div>
          )}

          {!isLoading && error && (
            <div className="bg-red-50 border border-red-100 text-red-700 rounded-xl p-5">
              {error}
            </div>
          )}

          {!isLoading && !error && posts.length === 0 && (
            <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
              <h2 className="text-xl font-semibold text-gray-900">No posts yet</h2>
              <p className="text-gray-500 mt-2">
                Be the first community member to share something.
              </p>
            </div>
          )}

          {!isLoading && !error && posts.map((post) => {
            const liked = currentUserId ? post.likes.includes(currentUserId) : false;

            return (
              <article
                key={post._id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    {post.userPhoto ? (
                      <img
                        src={post.userPhoto}
                        alt={post.userName || "User"}
                        className="h-11 w-11 rounded-full object-cover"
                      />
                    ) : (
                      <div className="h-11 w-11 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-semibold">
                        {post.userName?.[0] || "U"}
                      </div>
                    )}
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {post.userName || "Community member"}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {post.createdAt ? new Date(post.createdAt).toLocaleString() : "Recently"}
                      </p>
                    </div>
                  </div>

                  {post.caption && (
                    <p className="text-gray-800 whitespace-pre-wrap mb-4">
                      {post.caption}
                    </p>
                  )}

                  {post.mediaUrl && post.mediaType === "image" && (
                    <img
                      src={post.mediaUrl}
                      alt="Public post media"
                      className="w-full max-h-[520px] rounded-xl object-contain bg-gray-50 border border-gray-100"
                    />
                  )}

                  {post.mediaUrl && post.mediaType === "video" && (
                    <video
                      src={post.mediaUrl}
                      controls
                      className="w-full max-h-[520px] rounded-xl bg-black"
                    />
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-gray-600">
                    <button
                      type="button"
                      onClick={() => handleLike(post._id)}
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 ${
                        liked
                          ? "bg-red-50 text-red-600"
                          : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                      }`}
                    >
                      <Heart className={`h-5 w-5 ${liked ? "fill-current" : ""}`} />
                      {post.likes.length}
                    </button>

                    <span className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2">
                      <MessageCircle className="h-5 w-5" />
                      {post.comments?.length || 0}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleShare(post._id)}
                      className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2 hover:bg-gray-200"
                    >
                      <Share2 className="h-5 w-5" />
                      {post.shares || 0}
                    </button>
                  </div>
                </div>

                <div className="border-t border-gray-100 p-6 bg-gray-50">
                  <div className="flex gap-3">
                    <input
                      value={commentInputs[post._id] || ""}
                      onChange={(event) =>
                        setCommentInputs((prev) => ({
                          ...prev,
                          [post._id]: event.target.value,
                        }))
                      }
                      placeholder="Write a comment..."
                      className="flex-1 rounded-lg border border-gray-200 text-gray-900 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleComment(post._id)}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                    >
                      Comment
                    </button>
                  </div>

                  {post.comments?.length > 0 && (
                    <div className="mt-5 space-y-3">
                      {post.comments.map((comment) => (
                        <div key={comment._id} className="rounded-lg bg-white p-3">
                          <p className="text-sm font-semibold text-gray-900">
                            {comment.userName || "Community member"}
                          </p>
                          <p className="text-gray-700">{comment.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </main>
  );
};

export default PublicSpace;
