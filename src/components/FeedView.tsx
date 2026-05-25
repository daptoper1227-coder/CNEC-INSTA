/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Heart, 
  MessageCircle, 
  Send, 
  Image as ImageIcon, 
  Smile, 
  X, 
  Clock, 
  Plus, 
  MoreHorizontal,
  ThumbsUp,
  ChevronLeft,
  ChevronRight,
  Film,
  Sparkles,
  Scissors,
  Bookmark,
  Languages
} from "lucide-react";
import { Post, Story, User } from "../types";

// Stock images depicting school life for convenient uploading
const CAMPUS_ARTSETS = [
  { name: "🏫 安柱校園正門", url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80" },
  { name: "📖 安柱多媒體圖書館", url: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=800&q=80" },
  { name: "🏀 班際籃球賽現場", url: "https://images.unsplash.com/photo-1544698310-74ea9d1c8258?w=800&q=80" },
  { name: "💻 計算機創科實驗室", url: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=800&q=80" },
  { name: "🎨 視覺藝術創作室", url: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800&q=80" },
  { name: "🎵 管樂團課後訓練員", url: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&q=80" },
  { name: "🎓 六年級畢業致意禮", url: "https://images.unsplash.com/photo-1519766304817-4f37bda74a27?w=800&q=80" }
];

// Curated beautiful stock video loops depicting campus activities
const STOCK_VIDEOS = [
  { name: "🏀 安柱班際籃球賽事花絮 (Basketball Loop)", url: "https://assets.mixkit.co/videos/preview/mixkit-basketball-player-screaming-after-scoring-a-basket-40436-large.mp4" },
  { name: "📖 自修室 DSE 奮鬥日常 (Library Study)", url: "https://assets.mixkit.co/videos/preview/mixkit-young-woman-studying-in-a-library-timelapse-40019-large.mp4" },
  { name: "💻 電腦及 STEM 小組研發紀錄 (STEM coding)", url: "https://assets.mixkit.co/videos/preview/mixkit-hand-typing-on-a-computer-keyboard-40360-large.mp4" },
  { name: "🎵 安柱音樂大師班精準奏鳴 (Music Solo)", url: "https://assets.mixkit.co/videos/preview/mixkit-playing-on-a-classical-piano-40026-large.mp4" }
];

interface FeedViewProps {
  posts: Post[];
  stories: Story[];
  currentUser: User;
  onLikePost: (postId: string) => void;
  onAddComment: (postId: string, commentText: string) => void;
  onAddPost: (
    content: string, 
    imageUrl: string, 
    isVideo?: boolean, 
    videoFilter?: string, 
    videoTextOverlay?: string, 
    videoTextPosition?: 'top' | 'center' | 'bottom', 
    videoTrimStart?: number, 
    videoTrimEnd?: number
  ) => void;
  onAddStory: (imageUrl: string, content: string) => void;
  language?: 'zh' | 'en';
}

export default function FeedView({
  posts,
  stories,
  currentUser,
  onLikePost,
  onAddComment,
  onAddPost,
  onAddStory,
  language = 'zh'
}: FeedViewProps) {
  const [newPostContent, setNewPostContent] = useState("");
  const [selectedPostImage, setSelectedPostImage] = useState(CAMPUS_ARTSETS[0].url);
  const [customPostImage, setCustomPostImage] = useState("");
  const [showPostModal, setShowPostModal] = useState(false);
  
  // Post Creator Modal current inner tab selection: 'image' | 'video'
  const [creatorTab, setCreatorTab] = useState<"image" | "video">("image");

  // Video Reel Editor dynamic States
  const [selectedVideoUrl, setSelectedVideoUrl] = useState(STOCK_VIDEOS[0].url);
  const [customVideoUrl, setCustomVideoUrl] = useState("");
  const [videoFilter, setVideoFilter] = useState<string>("normal"); // normal, vintage, monochrome, warm, cyberpunk
  const [videoTextOverlay, setVideoTextOverlay] = useState<string>("");
  const [videoTextPosition, setVideoTextPosition] = useState<'top' | 'center' | 'bottom'>("center");
  const [videoTrimStart, setVideoTrimStart] = useState<number>(0);
  const [videoTrimEnd, setVideoTrimEnd] = useState<number>(15);

  // Story states
  const [activeStoryIdx, setActiveStoryIdx] = useState<number | null>(null);
  const [showStoryCreateModal, setShowStoryCreateModal] = useState(false);
  const [newStoryContent, setNewStoryContent] = useState("");
  const [selectedStoryImage, setSelectedStoryImage] = useState(CAMPUS_ARTSETS[1].url);

  // Modern Stories Interaction states
  const [localStories, setLocalStories] = useState<Story[]>([]);
  const [storyReplyText, setStoryReplyText] = useState("");
  const [replyFeedbackMsg, setReplyFeedbackMsg] = useState("");

  useState(() => {
    setLocalStories(stories);
  });

  React.useEffect(() => {
    setLocalStories(stories);
  }, [stories]);

  const handleStoryLike = async (storyId: string) => {
    try {
      const response = await fetch(`/api/stories/${storyId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id })
      });
      if (response.ok) {
        const updatedStory = await response.json();
        setLocalStories(prev => prev.map(s => s.id === storyId ? updatedStory : s));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleStoryReact = async (storyId: string, emoji: string) => {
    try {
      const response = await fetch(`/api/stories/${storyId}/react`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, emoji })
      });
      if (response.ok) {
        const updatedStory = await response.json();
        setLocalStories(prev => prev.map(s => s.id === storyId ? updatedStory : s));
        setReplyFeedbackMsg(`已傳送快速表態：${emoji}`);
        setTimeout(() => setReplyFeedbackMsg(""), 2200);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleStoryReplySubmit = async (e: React.FormEvent, storyId: string) => {
    e.preventDefault();
    if (!storyReplyText.trim()) return;

    try {
      const response = await fetch(`/api/stories/${storyId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          userName: currentUser.name,
          userAvatar: currentUser.avatar,
          text: storyReplyText
        })
      });
      if (response.ok) {
        const updatedStory = await response.json();
        setLocalStories(prev => prev.map(s => s.id === storyId ? updatedStory : s));
        setStoryReplyText("");
        setReplyFeedbackMsg("已以私信發送回覆該同學！📥");
        setTimeout(() => setReplyFeedbackMsg(""), 3000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // New Comment inline states
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const handleCreatePostSubmit = () => {
    if (!newPostContent.trim()) return;

    if (creatorTab === "image") {
      const finalImage = customPostImage.trim() || selectedPostImage;
      onAddPost(newPostContent, finalImage, false);
    } else {
      // Send Reels with full Instagram properties!
      const finalVideo = customVideoUrl.trim() || selectedVideoUrl;
      onAddPost(
        newPostContent, 
        finalVideo, 
        true, 
        videoFilter, 
        videoTextOverlay, 
        videoTextPosition, 
        videoTrimStart, 
        videoTrimEnd
      );
    }

    // Reset All State
    setNewPostContent("");
    setCustomPostImage("");
    setCustomVideoUrl("");
    setVideoFilter("normal");
    setVideoTextOverlay("");
    setVideoTrimStart(0);
    setVideoTrimEnd(15);
    setShowPostModal(false);
  };

  const handleCreateStorySubmit = () => {
    onAddStory(selectedStoryImage, newStoryContent);
    setNewStoryContent("");
    setShowStoryCreateModal(false);
  };

  const currentActiveStory = activeStoryIdx !== null ? localStories[activeStoryIdx] : null;

  const handlePrevStory = () => {
    if (activeStoryIdx !== null && activeStoryIdx > 0) {
      setActiveStoryIdx(activeStoryIdx - 1);
    }
  };

  const handleNextStory = () => {
    if (activeStoryIdx !== null && activeStoryIdx < localStories.length - 1) {
      setActiveStoryIdx(activeStoryIdx + 1);
    } else {
      setActiveStoryIdx(null); // Close
    }
  };

  // Maps UI filters to actual CSS style rules in real time!
  const getFilterStyle = (filterName: string) => {
    switch (filterName) {
      case "vintage":
        return { filter: "sepia(0.85) contrast(1.1) brightness(0.95)" };
      case "monochrome":
        return { filter: "grayscale(1) contrast(1.2)" };
      case "warm":
        return { filter: "hue-rotate(340deg) saturate(1.4) brightness(1.02)" };
      case "cyberpunk":
        return { filter: "hue-rotate(90deg) saturate(2.2) brightness(1.1) contrast(1.2)" };
      default:
        return {};
    }
  };

  const getOverlayTextClass = (position: 'top' | 'center' | 'bottom') => {
    switch (position) {
      case "top":
        return "absolute top-5 left-1/2 -translate-x-1/2 w-[85%] text-center";
      case "center":
        return "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] text-center";
      case "bottom":
        return "absolute bottom-5 left-1/2 -translate-x-1/2 w-[85%] text-center";
    }
  };

  const t = {
    zh: {
      storyText: "發佈限時動態",
      addPostPlac: "安柱生活誌",
      likedCount: "點讚",
      commentCount: "留言",
      times: "次",
      commentPlac: "為貼文寫下你的安柱心聲...",
      postModalTitle: "發佈安柱全新貼文",
      postModalDes: "發表社際運動、STEM小組、自修心得或日常校內短片影音 Reels。",
      photoTab: "📸 圖文貼文",
      videoTab: "🎥 短片影音 Reels",
      captionPlac: "寫點今天在梨貝街的精彩回憶吧！...",
      presetImgLabel: "選擇校園主題照片 (Presets)",
      presetVidLabel: "選擇校園主題短影片 (Stock Footage)",
      trimLabel: "短片時間軸剪輯 (Trim Timeline)",
      filterLabel: "多媒體復古濾鏡 (Instagram Filters)",
      overlayTextLabel: "添加文字浮水印叠加强調 (Text Watermark)",
      overlayPlacement: "文字定位 (Overlay Position)",
      submitPost: "發佈內容",
      durationIndicator: "剪輯區間"
    },
    en: {
      storyText: "Post Story",
      addPostPlac: "CNEC Life Blog",
      likedCount: "Likes",
      commentCount: "Comments",
      times: "times",
      commentPlac: "Write a school comment here...",
      postModalTitle: "Create Campus Post",
      postModalDes: "Publish athletic club updates, STEM groups work, or dynamic modern short Reels.",
      photoTab: "📸 Picture Post",
      videoTab: "🎥 Video Reels & Editor",
      captionPlac: "Write some great moments at Kwai Chung campus...",
      presetImgLabel: "Select thematic picture preset:",
      presetVidLabel: "Select school loop video template:",
      trimLabel: "Trim Duration (0s - 30s):",
      filterLabel: "Aesthetic Video Filter Layout:",
      overlayTextLabel: "Float Watermark Text Annotation:",
      overlayPlacement: "Text Floating Alignment:",
      submitPost: "Publish Feed",
      durationIndicator: "Trim Interval"
    }
  }[language];

  return (
    <div id="feed-container" className="space-y-6">
      
      {/* 1. STORIES TRAY */}
      <div id="stories-tray" className="liquid-rounded-card p-5 border border-gray-100/50 shadow-sm flex items-center gap-4 overflow-x-auto scrollbar-none">
        
        {/* Create Story trigger */}
        <button 
          id="btn-create-story"
          onClick={() => setShowStoryCreateModal(true)}
          className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer"
        >
          <div className="relative w-16 h-16 rounded-full bg-slate-50 border border-blue-600/25 flex items-center justify-center hover:bg-blue-50/40 transition p-1 shadow-sm">
            <div className="liquid-avatar-sphere">
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name} 
                className="w-12 h-12 object-cover opacity-80" 
              />
            </div>
            <div className="absolute bottom-0 right-0 w-5.5 h-5.5 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-md border-2 border-white">
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
            </div>
          </div>
          <span className="text-[10px] text-gray-400 font-extrabold truncate w-16 text-center">{t.storyText}</span>
        </button>

        {/* Stories list */}
        {localStories.map((story, idx) => (
          <button 
            key={story.id}
            id={`story-item-${story.id}`}
            onClick={() => setActiveStoryIdx(idx)}
            className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer group animate-fade-in"
          >
            <div className="liquid-avatar-sphere transition-transform select-none">
              <img 
                src={story.userAvatar} 
                alt={story.userName} 
                className="w-13 h-13 object-cover" 
              />
            </div>
            <span className="text-[10px] text-gray-505 font-bold truncate w-14 text-center">
              {story.userName.split(" ")[0]}
            </span>
          </button>
        ))}

        {localStories.length === 0 && (
          <div className="text-xs text-gray-400 py-4 px-2 italic font-mono flex-1">
            ✨ 沒有同學發佈 24 小時限時動態，點擊左側發佈！
          </div>
        )}
      </div>

      {/* 2. POST CREATOR QUICK BANNER */}
      <div className="liquid-rounded-card p-4 flex items-center gap-3">
        <div className="liquid-avatar-sphere shrink-0">
          <img src={currentUser.avatar} className="w-10 h-10 object-cover" alt={currentUser.name} />
        </div>
        <button 
          id="btn-trigger-post"
          onClick={() => {
            setCreatorTab("image");
            setShowPostModal(true);
          }}
          className="flex-1 liquid-input text-left px-4 py-2.5 text-xs text-gray-500 font-semibold border border-transparent transition flex items-center justify-between"
        >
          <span>{currentUser.name}，發表課業展示或 Reels 短影音剪輯嗎？...</span>
          <Film className="w-4 h-4 text-slate-400 stroke-[2] shrink-0" />
        </button>
      </div>

      {/* 3. POST FEED LIST */}
      <div id="posts-list" className="space-y-6">
        {posts.map((post) => {
          const hasLiked = post.likes.includes(currentUser.id);
          const currentCommentInput = commentInputs[post.id] || "";
          const isVideo = post.isVideo;

          return (
            <article 
              key={post.id} 
              id={`post-card-${post.id}`}
              className="liquid-rounded-card overflow-hidden animate-fade-in"
            >
              
              {/* Post Header */}
              <div className="p-4 flex items-center justify-between border-b border-gray-100/40">
                <div className="flex items-center gap-3">
                  <div className="liquid-avatar-sphere shrink-0">
                    <img src={post.userAvatar} alt={post.userName} className="w-10 h-10 object-cover" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-gray-800 flex items-center gap-1.5">
                      <span>{post.userName}</span>
                      <span className="bg-blue-100 text-blue-700 font-extrabold text-[9px] px-1.5 py-0.5 rounded-lg uppercase tracking-wider">
                        {post.userClass}
                      </span>
                    </h3>
                    <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(post.createdAt).toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit" })}</span>
                      <span>•</span>
                      <span>{new Date(post.createdAt).toLocaleDateString("zh-HK")}</span>
                    </p>
                  </div>
                </div>

                <div className="flex gap-1">
                  {isVideo && (
                    <span className="text-[9px] bg-red-100/80 text-red-600 border border-red-200/50 font-black px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs animate-pulse">
                      <Film className="w-3 h-3" />
                      <span>REELS</span>
                    </span>
                  )}
                  <button className="text-gray-400 hover:text-gray-600">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Media Block (Conditional Video Player vs Photo element) */}
              <div className="relative aspect-video w-full bg-slate-900 border-y flex items-center justify-center overflow-hidden">
                {isVideo ? (
                  <>
                    <video 
                      src={post.imageUrl} 
                      controls 
                      loop
                      muted
                      className="w-full max-h-full object-contain" 
                      style={post.videoFilter ? getFilterStyle(post.videoFilter) : {}}
                    />
                    
                    {/* Floating watermarked text overlay if exists */}
                    {post.videoTextOverlay && (
                      <div className={getOverlayTextClass(post.videoTextPosition || 'center')}>
                        <span className="bg-black/70 backdrop-blur-md text-[14px] text-white font-black px-3.5 py-1.5 rounded-xl border border-white/20 shadow-lg select-none uppercase tracking-wide">
                          {post.videoTextOverlay}
                        </span>
                      </div>
                    )}

                    {/* Trim and Filter Diagnostics Pill tag */}
                    <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-[8px] text-yellow-300 font-mono font-bold py-0.5 px-2 rounded-lg flex items-center gap-1 border border-white/10 z-10">
                      <Scissors className="w-2.5 h-2.5" />
                      <span>
                        {t.durationIndicator}: {post.videoTrimStart || 0}s ~ {post.videoTrimEnd || 15}s
                      </span>
                      {post.videoFilter !== "normal" && (
                        <>
                          <span>•</span>
                          <span className="uppercase text-white">[{post.videoFilter}]</span>
                        </>
                      )}
                    </div>
                  </>
                ) : (
                  <img 
                    referrerPolicy="no-referrer"
                    src={post.imageUrl} 
                    alt="Post attachment" 
                    className="w-full h-full object-cover" 
                  />
                )}
              </div>

              {/* Interactive buttons */}
              <div className="p-4 pb-2 flex items-center justify-between border-b border-gray-50">
                <div className="flex items-center gap-4">
                  <button 
                    id={`btn-like-${post.id}`}
                    onClick={() => onLikePost(post.id)}
                    className={`flex items-center gap-1.5 text-xs font-black cursor-pointer transition ${
                      hasLiked ? "text-red-500 scale-105" : "text-gray-500 hover:text-red-500"
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${hasLiked ? "fill-current" : ""}`} />
                    <span>{t.likedCount} • {post.likes.length} {t.times}</span>
                  </button>

                  <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500">
                    <MessageCircle className="w-5 h-5" />
                    <span>{t.commentCount} • {post.comments.length}</span>
                  </div>
                </div>

                <span className="text-[10px] text-gray-400 font-mono select-all">POST_ID: {post.id}</span>
              </div>

              {/* Caption & Body */}
              <div className="p-4 py-3 text-sm text-gray-700 leading-relaxed font-semibold whitespace-pre-wrap">
                {post.content}
              </div>

              {/* Comments drawer layout */}
              <div className="px-4 py-2 bg-slate-50 border-t border-gray-50 max-h-56 overflow-y-auto space-y-2.5">
                {post.comments.map((comment) => (
                  <div key={comment.id} className="flex gap-2 text-xs text-gray-700 animate-fade-in">
                    <img src={comment.userAvatar} className="w-6 h-6 rounded-full object-cover border" alt={comment.userName} />
                    <div className="bg-white rounded-xl p-2 flex-1 shadow-sm border border-slate-100">
                      <div className="flex justify-between items-center mb-0.5">
                        <span className="font-extrabold text-gray-800 text-[11px]">{comment.userName}</span>
                        <span className="text-[8px] text-gray-400">
                          {new Date(comment.createdAt).toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      <p className="text-gray-600 font-medium text-xs leading-4">{comment.text}</p>
                    </div>
                  </div>
                ))}

                {post.comments.length === 0 && (
                  <p className="text-[10px] text-gray-400 py-1 text-center font-mono">📋 沙發還空著，快來發表你對安柱的第一條意見。</p>
                )}
              </div>

              {/* Comment Input Composer */}
              <div className="p-3 bg-white border-t border-gray-100 flex items-center gap-2">
                <input 
                  type="text"
                  placeholder={t.commentPlac}
                  value={currentCommentInput}
                  onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && currentCommentInput.trim()) {
                      onAddComment(post.id, currentCommentInput);
                      setCommentInputs({ ...commentInputs, [post.id]: "" });
                    }
                  }}
                  className="flex-1 liquid-input text-xs px-4 py-3 border border-transparent focus:outline-none focus:ring-1 focus:ring-blue-600 font-bold text-slate-700"
                />
                <button 
                  id={`btn-comment-${post.id}`}
                  onClick={() => {
                    if (currentCommentInput.trim()) {
                      onAddComment(post.id, currentCommentInput);
                      setCommentInputs({ ...commentInputs, [post.id]: "" });
                    }
                  }}
                  disabled={!currentCommentInput.trim()}
                  className="p-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 transition-all duration-200 cursor-pointer shadow-md shadow-blue-500/10 hover:shadow-lg hover:shadow-blue-500/20"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>

            </article>
          );
        })}
      </div>

      {/* 4. MODAL: FULL-SCREEN STORY SLIDER */}
      {currentActiveStory && (
        <div id="story-popup-overlay" className="fixed inset-0 bg-black/95 flex flex-col justify-center items-center z-50 p-4 select-none animate-fade-in">
          <div className="relative w-full max-w-md bg-zinc-900 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[75vh]">
            
            {/* Story Top progress indicator */}
            <div className="absolute top-2 left-0 right-0 px-3 z-10 flex gap-1">
              {localStories.map((s, sIdx) => (
                <div key={s.id} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                  <div 
                    className={`h-full bg-yellow-405 transition-all duration-3000 ${
                      sIdx < activeStoryIdx ? "w-full" : sIdx === activeStoryIdx ? "w-1/2 animate-pulse" : "w-0"
                    }`}
                  />
                </div>
              ))}
            </div>

            {/* Story header info */}
            <div className="absolute top-5 left-0 right-0 px-3 py-1 flex items-center justify-between z-10 text-white bg-gradient-to-b from-black/60 to-transparent">
              <div className="flex items-center gap-2">
                <img src={currentActiveStory.userAvatar} className="w-8 h-8 rounded-full border border-white" alt="Avatar" />
                <div>
                  <h4 className="font-semibold text-xs">{currentActiveStory.userName}</h4>
                  <p className="text-[9px] text-zinc-300">
                    {new Date(currentActiveStory.createdAt).toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
              <button onClick={() => setActiveStoryIdx(null)} className="text-zinc-200 hover:text-white bg-black/30 p-1.5 rounded-full">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Story image view */}
            <div className="flex-1 w-full bg-zinc-950 flex items-center justify-center relative">
              <img 
                referrerPolicy="no-referrer"
                src={currentActiveStory.imageUrl} 
                alt="Active Campus Story" 
                className="w-full max-h-full object-contain" 
              />

              {/* Float emojis reaction bar inside */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md px-3 py-2 rounded-2xl flex gap-3.5 border border-white/10 shadow-lg z-10">
                {["🔥", "👏", "😮", "😢", "❤️"].map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => handleStoryReact(currentActiveStory.id, emoji)}
                    className="text-lg hover:scale-125 transition cursor-pointer active:scale-95"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Content Text caption overlay */}
            {currentActiveStory.content && (
              <div className="p-4 bg-black/80 text-white border-t border-zinc-800 text-center text-xs tracking-wide font-sans">
                <p className="font-medium">{currentActiveStory.content}</p>
              </div>
            )}

            {/* Reactions summary and Direct private replies section */}
            <div className="p-3 bg-zinc-900 border-t border-zinc-850 space-y-2">
              <div className="flex items-center justify-between text-[10px] text-zinc-400">
                <div className="flex items-center gap-1.5">
                  <span className="text-red-500 font-bold">❤️</span>
                  <span className="font-bold">{currentActiveStory.likes?.length || 0} 個安柱讚</span>
                </div>
                {replyFeedbackMsg && (
                  <span className="text-yellow-400 font-black animate-pulse">{replyFeedbackMsg}</span>
                )}
                {currentActiveStory.replies && currentActiveStory.replies.length > 0 && (
                  <span className="font-bold">📥 {currentActiveStory.replies.length} 條私信</span>
                )}
              </div>

              {/* Double actions forms */}
              <form 
                onSubmit={(e) => handleStoryReplySubmit(e, currentActiveStory.id)}
                className="flex gap-2 items-center"
              >
                <button
                  type="button"
                  onClick={() => handleStoryLike(currentActiveStory.id)}
                  className={`p-2 rounded-xl transition cursor-pointer shrink-0 ${
                    currentActiveStory.likes?.includes(currentUser.id) 
                      ? "bg-red-650 text-white border border-transparent" 
                      : "bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 text-zinc-350"
                  }`}
                >
                  <Heart className={`w-4 h-4 ${currentActiveStory.likes?.includes(currentUser.id) ? "fill-current" : ""}`} />
                </button>

                <input
                  type="text"
                  required
                  placeholder="傳送私訊回覆限時動態..."
                  value={storyReplyText}
                  onChange={(e) => setStoryReplyText(e.target.value)}
                  className="flex-1 bg-zinc-800 border border-zinc-700 text-white rounded-xl px-3 py-1.5 text-xs placeholder-zinc-500 outline-none"
                />

                <button
                  type="submit"
                  disabled={!storyReplyText.trim()}
                  className="bg-blue-605 hover:bg-blue-700 text-white font-bold rounded-xl px-3.5 py-1.5 text-xs shrink-0 flex items-center justify-center cursor-pointer disabled:opacity-50"
                >
                  傳送
                </button>
              </form>
            </div>

            {/* Next/Prev buttons */}
            <button 
              onClick={handlePrevStory}
              disabled={activeStoryIdx === 0}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/25 disabled:opacity-30 disabled:pointer-events-none p-2 rounded-full text-white"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button 
              onClick={handleNextStory}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/25 p-2 rounded-full text-white"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}

      {/* 5. MODAL: CREATE POST MODAL WITH INTERACTIVE FRONTEND VIDEO EDITOR */}
      {showPostModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative animate-fade-in my-8">
            <button 
              onClick={() => setShowPostModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 p-1 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-display font-black text-xl text-slate-900 mb-1 flex items-center gap-2">
              <span>{t.postModalTitle}</span>
              <span className="text-[10px] bg-blue-600 text-white font-mono font-black py-0.5 px-2 rounded-md">
                IG_STUDENT_STUDENT
              </span>
            </h2>
            <p className="text-xs text-gray-400 mb-4">{t.postModalDes}</p>

            {/* TAB SELECTOR ON TOP */}
            <div className="flex bg-slate-100 p-1 rounded-xl mb-4 border border-slate-150">
              <button
                type="button"
                onClick={() => setCreatorTab("image")}
                className={`flex-1 py-1.5 rounded-lg text-xs font-black transition ${
                  creatorTab === "image" ? "bg-white text-blue-700 shadow-sm" : "text-gray-500 hover:text-slate-800"
                }`}
              >
                {t.photoTab}
              </button>
              <button
                type="button"
                id="btn-tab-video"
                onClick={() => setCreatorTab("video")}
                className={`flex-1 py-1.5 rounded-lg text-xs font-black transition ${
                  creatorTab === "video" ? "bg-blue-650 text-white shadow-sm" : "text-gray-500 hover:text-slate-800"
                }`}
              >
                {t.videoTab}
              </button>
            </div>

            <div className="space-y-4">
              {/* Common Caption Body */}
              <div>
                <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest mb-1.5">貼文內容 (Caption)</label>
                <textarea
                  rows={2}
                  placeholder={t.captionPlac}
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  className="w-full bg-slate-100 border border-transparent rounded-xl p-3 text-xs focus:ring-1 focus:ring-blue-600 focus:bg-white focus:outline-none font-bold text-slate-700"
                />
              </div>

              {/* A. PHOTO CREATOR MODULE */}
              {creatorTab === "image" ? (
                <div className="animate-fade-in space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">{t.presetImgLabel}</label>
                    <div className="grid grid-cols-2 gap-1.5 max-h-28 overflow-y-auto mb-3 border p-1.5 rounded-xl bg-slate-50">
                      {CAMPUS_ARTSETS.map((asset) => (
                        <button
                          key={asset.name}
                          type="button"
                          onClick={() => {
                            setSelectedPostImage(asset.url);
                            setCustomPostImage(""); // Reset
                          }}
                          className={`text-[10px] text-left px-2 py-1 rounded-lg transition border font-semibold ${
                            selectedPostImage === asset.url && !customPostImage
                              ? "bg-slate-900 text-white border-slate-900"
                              : "bg-white hover:bg-slate-100 border-slate-150 text-gray-600"
                          }`}
                        >
                          {asset.name}
                        </button>
                      ))}
                    </div>

                    <div className="text-center font-bold text-[9px] text-slate-350 my-1">— 或者 —</div>

                    <input 
                      type="text"
                      placeholder="手動粘貼外部網絡圖片地址 URL..."
                      value={customPostImage}
                      onChange={(e) => setCustomPostImage(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-blue-600 outline-none text-gray-500"
                    />
                  </div>

                  {/* Preview box */}
                  <div className="p-2 border border-dashed rounded-xl flex items-center gap-3">
                    <img 
                      src={customPostImage.trim() || selectedPostImage} 
                      className="w-16 h-10 object-cover rounded-lg border" 
                      alt="Post preview" 
                    />
                    <span className="text-[10px] text-gray-400 font-mono italic">
                      圖片貼文預覽
                    </span>
                  </div>
                </div>
              ) : (
                /* B. ADVANCED INSTAGRAM MOUNTED VIDEO REELS EDITOR MODULE */
                <div className="animate-fade-in space-y-4 font-sans bg-slate-50 p-4 border rounded-2xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Video Selection list */}
                    <div className="space-y-3.5">
                      <div>
                        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                          {t.presetVidLabel}
                        </label>
                        <div className="space-y-1.5 max-h-32 overflow-y-auto p-1.5 bg-white border rounded-xl shadow-xs">
                          {STOCK_VIDEOS.map((vid) => (
                            <button
                              key={vid.name}
                              type="button"
                              onClick={() => {
                                setSelectedVideoUrl(vid.url);
                                setCustomVideoUrl("");
                              }}
                              className={`w-full text-[10px] text-left px-2.5 py-1.5 rounded-lg transition border font-bold ${
                                selectedVideoUrl === vid.url && !customVideoUrl
                                  ? "bg-blue-600 text-white border-blue-600"
                                  : "bg-slate-50 hover:bg-slate-100 border-slate-150 text-slate-700"
                              }`}
                            >
                              🎥 {vid.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Custom Video input */}
                      <div>
                        <input 
                          type="text"
                          placeholder="模擬外部 MP4 連結地址..."
                          value={customVideoUrl}
                          onChange={(e) => setCustomVideoUrl(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-[10px] outline-none text-gray-500"
                        />
                      </div>

                      {/* Video Trim Sliders */}
                      <div className="p-3 bg-white border rounded-xl space-y-2.5 shadow-xs">
                        <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest flex justify-between">
                          <span>{t.trimLabel}</span>
                          <span className="text-blue-700 font-mono font-black">{videoTrimStart}s - {videoTrimEnd}s</span>
                        </label>
                        
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] text-slate-400 font-bold shrink-0">起點 (Start):</span>
                            <input 
                              type="range"
                              min={0}
                              max={15}
                              value={videoTrimStart}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                setVideoTrimStart(val);
                                if (val >= videoTrimEnd) setVideoTrimEnd(val + 1);
                              }}
                              className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                            />
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[9px] text-slate-400 font-bold shrink-0">終點 (End):</span>
                            <input 
                              type="range"
                              min={5}
                              max={30}
                              value={videoTrimEnd}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                setVideoTrimEnd(Math.max(val, videoTrimStart + 1));
                              }}
                              className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                            />
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* LIVE WATERMARK PLAYER PREVIEW */}
                    <div className="space-y-3 flex flex-col justify-between">
                      <div className="relative aspect-video w-full bg-slate-950 rounded-2xl border shadow-md flex items-center justify-center overflow-hidden">
                        
                        <video 
                          key={customVideoUrl.trim() || selectedVideoUrl}
                          src={customVideoUrl.trim() || selectedVideoUrl}
                          autoPlay
                          muted
                          loop
                          className="w-full h-full object-contain"
                          style={getFilterStyle(videoFilter)}
                        />

                        {/* Text Overlay element floating */}
                        {videoTextOverlay && (
                          <div className={getOverlayTextClass(videoTextPosition)}>
                            <span className="bg-black/75 text-[12px] text-yellow-300 font-sans font-black px-2.5 py-1 rounded-lg border border-yellow-300/35 shadow-md">
                              {videoTextOverlay}
                            </span>
                          </div>
                        )}

                        {/* Top corner watermark badges */}
                        <div className="absolute top-2 right-2 bg-red-600/95 text-white text-[8px] font-mono font-black py-0.5 px-1.5 rounded uppercase tracking-wider scale-90">
                          LIVE EDITOR
                        </div>
                      </div>

                      {/* Overlay Watermark inputs */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <input 
                            type="text"
                            maxLength={35}
                            placeholder="浮水印疊加 (DSE Fighting! 📝)"
                            value={videoTextOverlay}
                            onChange={(e) => setVideoTextOverlay(e.target.value)}
                            className="w-full bg-white border border-slate-205 rounded-xl px-2.5 py-1.5 text-[10px] outline-none font-bold placeholder-slate-400 text-slate-700"
                          />
                        </div>
                        <div>
                          <select
                            value={videoTextPosition}
                            onChange={(e) => setVideoTextPosition(e.target.value as any)}
                            className="w-full bg-white border border-slate-205 rounded-xl px-2 py-1.5 text-[10px] outline-none font-bold text-slate-600"
                          >
                            <option value="top">🔝 頂部 (Top)</option>
                            <option value="center">🎯 居中 (Center)</option>
                            <option value="bottom">🀄 底部 (Bottom)</option>
                          </select>
                        </div>
                      </div>

                    </div>

                  </div>

                  {/* 100% Real-time Interactive filters button rack */}
                  <div className="border-t pt-2.5">
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                      {t.filterLabel}
                    </label>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[
                        { id: "normal", label: "原創 (Normal)", color: "bg-slate-350" },
                        { id: "vintage", label: "復古 (Sepia)", color: "bg-amber-600" },
                        { id: "monochrome", label: "黑白 (Mono)", color: "bg-zinc-805" },
                        { id: "warm", label: "櫻花暖 (Warm)", color: "bg-rose-400" },
                        { id: "cyberpunk", label: "迷幻 (Cyber)", color: "bg-purple-600" }
                      ].map((fil) => (
                        <button
                          key={fil.id}
                          type="button"
                          onClick={() => setVideoFilter(fil.id)}
                          className={`py-1.5 rounded-lg text-[9px] font-bold text-center border transition ${
                            videoFilter === fil.id
                              ? "bg-blue-600 border-blue-600 text-white shadow-md font-black"
                              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {fil.label}
                        </button>
                      ))}
                    </div>
                  </div>

                </div>
              )}

              {/* Submit panel buttons */}
              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={() => setShowPostModal(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-gray-650 font-black text-xs rounded-xl"
                >
                  取消
                </button>
                <button
                  disabled={!newPostContent.trim()}
                  onClick={handleCreatePostSubmit}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 font-black text-xs text-white rounded-xl shadow-md cursor-pointer transition flex items-center justify-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                  <span>{t.submitPost}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. MODAL: CREATE STORY */}
      {showStoryCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <button 
              onClick={() => setShowStoryCreateModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 p-1 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-display font-black text-lg text-slate-900 mb-4">發佈 24 小時限時動態</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-405 mb-1">主打圖片 Theme Image</label>
                <div className="grid grid-cols-2 gap-1.5 max-h-24 overflow-y-auto mb-3 border p-1 rounded-xl bg-slate-50">
                  {CAMPUS_ARTSETS.map((asset) => (
                    <button
                      key={"story_set_" + asset.name}
                      onClick={() => setSelectedStoryImage(asset.url)}
                      className={`text-[9px] text-left px-2 py-1 rounded-lg transition border font-bold ${
                        selectedStoryImage === asset.url
                          ? "bg-yellow-400 text-school-green-950 border-yellow-400"
                          : "bg-white hover:bg-slate-100 border-slate-150 text-gray-600"
                      }`}
                    >
                      {asset.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">短語/文字內容 (50字以內)</label>
                <input
                  type="text"
                  maxLength={50}
                  placeholder="自修讀 DSE 衝刺加油！"
                  value={newStoryContent}
                  onChange={(e) => setNewStoryContent(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-blue-600 outline-none font-bold"
                />
              </div>

              <div className="p-3 bg-blue-50 border border-blue-105 rounded-xl flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-700 shrink-0" />
                <span className="text-[10px] text-blue-900 leading-normal">
                  限時動態將在 <strong>24小時</strong> 後由系統自動隱藏及封存歸檔。
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowStoryCreateModal(false)}
                  className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-gray-600 text-xs rounded-xl"
                >
                  取消
                </button>
                <button
                  onClick={handleCreateStorySubmit}
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-xl font-black cursor-pointer shadow-sm"
                >
                  發佈限時動態
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

