import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { SCHOOL_FULL_NAME, DEVELOPER } from '@/constants';
import KhalidBrand from '@/components/KhalidBrand';
import { toast } from 'sonner';

// ══════════════════════════════════════════════════════════════════
// 📰 NEWS FEED — Public social feed for school (like Instagram/Facebook)
// Posts, comments, reactions — accessible to all visitors
// ══════════════════════════════════════════════════════════════════

interface Post {
  id: string;
  title: string;
  content: string;
  media_url: string | null;
  media_type: string;
  post_type: string;
  is_pinned: boolean;
  views_count: number;
  created_at: string;
}

interface Comment {
  id: string;
  post_id: string;
  author_name: string;
  author_type: string;
  content: string;
  emoji: string | null;
  created_at: string;
}

const POST_ICONS: Record<string, string> = {
  announcement: '📢',
  event: '🎉',
  result: '📊',
  news: '📰',
};

const POST_LABELS: Record<string, string> = {
  announcement: 'إعلان',
  event: 'فعالية',
  result: 'نتائج',
  news: 'خبر',
};

const POST_COLORS: Record<string, string> = {
  announcement: 'bg-blue-100 text-blue-700',
  event: 'bg-amber-100 text-amber-700',
  result: 'bg-green-100 text-green-700',
  news: 'bg-purple-100 text-purple-700',
};

const EMOJIS = ['❤️', '👏', '🎉', '😊', '💪', '🌟', '👍', '🙏'];

interface NewsFeedProps {
  isAdmin?: boolean;
}

const NewsFeed: React.FC<NewsFeedProps> = ({ isAdmin = false }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<Record<string, Comment[]>>({});
  const [loading, setLoading] = useState(true);
  const [expandedPost, setExpandedPost] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState<Record<string, string>>({});
  const [commentName, setCommentName] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [subscriberEmail, setSubscriberEmail] = useState('');
  const [subscriberName, setSubscriberName] = useState('');
  const [showSubscribe, setShowSubscribe] = useState(false);

  // Admin post form
  const [showPostForm, setShowPostForm] = useState(false);
  const [postForm, setPostForm] = useState({ title: '', content: '', post_type: 'announcement', is_pinned: false });
  const [postLoading, setPostLoading] = useState(false);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);

  useEffect(() => {
    loadPosts();
    // Track visit
    supabase.from('page_views').insert({ page: '/news', visitor_type: isAdmin ? 'admin' : 'visitor' }).then(() => {});
  }, [filterType]);

  const loadPosts = async () => {
    setLoading(true);
    let query = supabase.from('school_posts').select('*').order('is_pinned', { ascending: false }).order('created_at', { ascending: false });
    if (filterType !== 'all') query = query.eq('post_type', filterType);
    const { data } = await query;
    setPosts(data || []);
    setLoading(false);
  };

  const loadComments = async (postId: string) => {
    const { data } = await supabase
      .from('post_comments')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });
    setComments(prev => ({ ...prev, [postId]: data || [] }));
    // Increment view count
    await supabase.from('school_posts').update({ views_count: posts.find(p => p.id === postId)?.views_count || 0 + 1 }).eq('id', postId);
  };

  const toggleComments = (postId: string) => {
    if (expandedPost === postId) {
      setExpandedPost(null);
    } else {
      setExpandedPost(postId);
      if (!comments[postId]) loadComments(postId);
    }
  };

  const submitComment = async (postId: string) => {
    const content = commentInput[postId]?.trim();
    if (!content) return;
    const name = commentName.trim() || 'زائر';
    const { error } = await supabase.from('post_comments').insert({
      post_id: postId,
      author_name: name,
      content,
      author_type: isAdmin ? 'admin' : 'visitor',
    });
    if (!error) {
      setCommentInput(prev => ({ ...prev, [postId]: '' }));
      loadComments(postId);
      toast.success('تم إضافة تعليقك!');
    }
  };

  const submitEmojiComment = async (postId: string, emoji: string) => {
    const name = commentName.trim() || 'زائر';
    await supabase.from('post_comments').insert({
      post_id: postId,
      author_name: name,
      content: emoji,
      emoji,
      author_type: isAdmin ? 'admin' : 'visitor',
    });
    loadComments(postId);
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subscriberEmail.trim()) return;
    const { error } = await supabase.from('subscribers').insert({
      email: subscriberEmail.trim().toLowerCase(),
      name: subscriberName.trim() || null,
    });
    if (error) {
      if (error.code === '23505') toast.success('أنت مشترك بالفعل! سنُعلمك بكل جديد');
      else toast.error('خطأ في الاشتراك');
    } else {
      toast.success('✅ تم اشتراكك بنجاح! ستصلك إشعارات بالمستجدات');
      setSubscriberEmail('');
      setSubscriberName('');
      setShowSubscribe(false);
    }
  };

  // Admin: create post
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postForm.title.trim() || !postForm.content.trim()) return;
    setPostLoading(true);
    let mediaUrl: string | null = null;
    let mediaType = 'none';

    if (mediaFile) {
      const ext = mediaFile.name.split('.').pop();
      const path = `posts/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from('school-files').upload(path, mediaFile, { upsert: true });
      if (!uploadError) {
        const { data: urlData } = supabase.storage.from('school-files').getPublicUrl(path);
        mediaUrl = urlData.publicUrl;
        mediaType = mediaFile.type.startsWith('image') ? 'image' : mediaFile.type.startsWith('video') ? 'video' : 'file';
      }
    }

    const { error } = await supabase.from('school_posts').insert({
      ...postForm,
      media_url: mediaUrl,
      media_type: mediaType,
    });

    setPostLoading(false);
    if (!error) {
      toast.success('✅ تم نشر المنشور بنجاح!');
      setShowPostForm(false);
      setPostForm({ title: '', content: '', post_type: 'announcement', is_pinned: false });
      setMediaFile(null);
      setMediaPreview(null);
      loadPosts();
    } else {
      toast.error('خطأ في النشر: ' + error.message);
    }
  };

  const deletePost = async (id: string) => {
    if (!confirm('هل تريد حذف هذا المنشور؟')) return;
    await supabase.from('school_posts').delete().eq('id', id);
    loadPosts();
    toast.success('تم الحذف');
  };

  const formatDate = (d: string) => {
    return new Date(d).toLocaleDateString('ar-YE', {
      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div dir="rtl" className={isAdmin ? '' : 'min-h-screen bg-gray-50'}>
      {!isAdmin && (
        <div className="bg-gradient-to-l from-[#0f2744] to-[#1a3a5c] text-white px-4 py-4 sticky top-0 z-10 shadow-lg">
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-lg">إ</div>
              <div>
                <p className="font-bold text-sm">{SCHOOL_FULL_NAME}</p>
                <p className="text-blue-300 text-xs">أخبار ومستجدات المدرسة</p>
              </div>
            </div>
            <button
              onClick={() => setShowSubscribe(!showSubscribe)}
              className="bg-amber-400 text-[#0f2744] px-3 py-1.5 rounded-lg text-xs font-bold"
            >
              🔔 اشترك
            </button>
          </div>
        </div>
      )}

      <div className={`max-w-2xl mx-auto ${isAdmin ? '' : 'px-4 py-6'}`}>
        {/* Subscribe Panel */}
        {showSubscribe && !isAdmin && (
          <div className="bg-[#0f2744] rounded-2xl p-5 mb-5 shadow-xl">
            <h3 className="text-white font-bold text-lg mb-1">🔔 اشترك في أخبار المدرسة</h3>
            <p className="text-blue-300 text-sm mb-4">ستصلك إشعارات بكل ما هو جديد مباشرة على بريدك</p>
            <form onSubmit={handleSubscribe} className="space-y-3">
              <input type="text" value={subscriberName} onChange={e => setSubscriberName(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                placeholder="اسمك (اختياري)" />
              <input type="email" value={subscriberEmail} onChange={e => setSubscriberEmail(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                placeholder="بريدك الإلكتروني" dir="ltr" required />
              <button type="submit" className="w-full py-3 bg-amber-400 text-[#0f2744] rounded-xl font-bold text-sm">
                ✅ اشتراك مجاني
              </button>
            </form>
          </div>
        )}

        {/* Admin Post Creator */}
        {isAdmin && (
          <div className="mb-5">
            <button
              onClick={() => setShowPostForm(!showPostForm)}
              className="w-full py-3.5 bg-gradient-to-l from-[#0f2744] to-[#1a6b3c] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-lg"
            >
              <span className="text-xl">➕</span>
              <span>نشر منشور جديد (خبر أو إعلان أو فعالية)</span>
            </button>

            {showPostForm && (
              <form onSubmit={handleCreatePost} className="mt-3 bg-white rounded-xl shadow-md border border-gray-100 p-5 space-y-4">
                <h3 className="font-bold text-[#0f2744] text-lg">📢 منشور جديد</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="form-label">نوع المنشور</label>
                    <select value={postForm.post_type} onChange={e => setPostForm(p => ({ ...p, post_type: e.target.value }))} className="form-input">
                      <option value="announcement">📢 إعلان</option>
                      <option value="event">🎉 فعالية</option>
                      <option value="result">📊 نتائج</option>
                      <option value="news">📰 خبر</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-2 cursor-pointer mb-2">
                      <input type="checkbox" checked={postForm.is_pinned} onChange={e => setPostForm(p => ({ ...p, is_pinned: e.target.checked }))} className="w-4 h-4 accent-amber-400" />
                      <span className="text-sm font-semibold text-gray-700">📌 تثبيت المنشور</span>
                    </label>
                  </div>
                </div>
                <div>
                  <label className="form-label">عنوان المنشور *</label>
                  <input type="text" value={postForm.title} onChange={e => setPostForm(p => ({ ...p, title: e.target.value }))}
                    className="form-input" placeholder="اكتب عنواناً جذاباً..." required />
                </div>
                <div>
                  <label className="form-label">محتوى المنشور *</label>
                  <textarea value={postForm.content} onChange={e => setPostForm(p => ({ ...p, content: e.target.value }))}
                    className="form-input h-28 resize-none" placeholder="اكتب التفاصيل هنا..." required />
                </div>
                <div>
                  <label className="form-label">صورة أو فيديو (اختياري)</label>
                  <input type="file" accept="image/*,video/*"
                    onChange={e => {
                      const f = e.target.files?.[0] || null;
                      setMediaFile(f);
                      if (f) setMediaPreview(URL.createObjectURL(f));
                    }}
                    className="form-input text-sm" />
                  {mediaPreview && (
                    <div className="mt-2 relative">
                      {mediaFile?.type.startsWith('image') ? (
                        <img src={mediaPreview} className="w-full max-h-48 object-cover rounded-xl" />
                      ) : (
                        <video src={mediaPreview} className="w-full max-h-48 rounded-xl" controls />
                      )}
                      <button type="button" onClick={() => { setMediaFile(null); setMediaPreview(null); }}
                        className="absolute top-2 left-2 bg-red-500 text-white w-7 h-7 rounded-full text-xs font-bold">✕</button>
                    </div>
                  )}
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowPostForm(false)} className="btn-secondary flex-1">إلغاء</button>
                  <button type="submit" disabled={postLoading} className="btn-primary flex-1">
                    {postLoading ? '⏳ جاري النشر...' : '🚀 نشر الآن'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
          {[
            { key: 'all', label: '📋 الكل' },
            { key: 'announcement', label: '📢 إعلانات' },
            { key: 'event', label: '🎉 فعاليات' },
            { key: 'result', label: '📊 نتائج' },
            { key: 'news', label: '📰 أخبار' },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilterType(f.key)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                filterType === f.key
                  ? 'bg-[#0f2744] text-white shadow-md'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Name Input for comments */}
        {!isAdmin && (
          <div className="bg-white rounded-xl border border-gray-100 p-3 mb-4 shadow-sm">
            <input type="text" value={commentName} onChange={e => setCommentName(e.target.value)}
              className="w-full text-sm outline-none text-gray-700" placeholder="اسمك للتعليق (اختياري)..." />
          </div>
        )}

        {/* Posts */}
        {loading ? (
          <div className="text-center py-12">
            <div className="w-10 h-10 border-4 border-[#0f2744]/20 border-t-[#0f2744] rounded-full animate-spin mx-auto mb-3" />
            <p className="text-gray-500 text-sm">جاري تحميل المنشورات...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
            <p className="text-4xl mb-2">📭</p>
            <p className="text-gray-500">لا توجد منشورات بعد</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map(post => (
              <div key={post.id} className={`bg-white rounded-2xl shadow-sm border overflow-hidden ${post.is_pinned ? 'border-amber-300 ring-1 ring-amber-200' : 'border-gray-100'}`}>
                {post.is_pinned && (
                  <div className="bg-amber-50 px-4 py-1.5 flex items-center gap-2 border-b border-amber-200">
                    <span className="text-amber-600 text-xs font-bold">📌 منشور مثبت</span>
                  </div>
                )}

                {/* Post Header */}
                <div className="p-4 pb-3">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0f2744] to-[#1a3a5c] flex items-center justify-center text-2xl flex-shrink-0">
                      {POST_ICONS[post.post_type] || '📋'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-black text-[#0f2744] text-sm">{SCHOOL_FULL_NAME}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${POST_COLORS[post.post_type] || 'bg-gray-100 text-gray-600'}`}>
                          {POST_LABELS[post.post_type] || post.post_type}
                        </span>
                      </div>
                      <p className="text-gray-400 text-xs">{formatDate(post.created_at)}</p>
                    </div>
                    {isAdmin && (
                      <button onClick={() => deletePost(post.id)} className="text-red-400 hover:text-red-600 text-lg flex-shrink-0" title="حذف">🗑️</button>
                    )}
                  </div>

                  <h3 className="font-black text-gray-900 text-base mt-3 leading-relaxed">{post.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed mt-1.5 whitespace-pre-line">{post.content}</p>
                </div>

                {/* Media */}
                {post.media_url && post.media_type === 'image' && (
                  <div className="px-4 pb-3">
                    <img src={post.media_url} alt={post.title} className="w-full rounded-xl max-h-72 object-cover" />
                  </div>
                )}
                {post.media_url && post.media_type === 'video' && (
                  <div className="px-4 pb-3">
                    <video src={post.media_url} controls className="w-full rounded-xl max-h-72" />
                  </div>
                )}

                {/* Stats & Actions */}
                <div className="px-4 py-2 border-t border-gray-50 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span>👁️ {post.views_count} مشاهدة</span>
                    <span>💬 {comments[post.id]?.length || 0} تعليق</span>
                  </div>
                  <button
                    onClick={() => toggleComments(post.id)}
                    className="text-xs font-semibold text-[#0f2744] hover:text-amber-600 transition-colors"
                  >
                    {expandedPost === post.id ? '🔼 إخفاء' : '💬 تعليق'}
                  </button>
                </div>

                {/* Emoji Reactions */}
                {expandedPost === post.id && (
                  <div className="px-4 pb-3">
                    <div className="flex gap-2 mb-3 flex-wrap">
                      {EMOJIS.map(emoji => (
                        <button
                          key={emoji}
                          onClick={() => submitEmojiComment(post.id, emoji)}
                          className="text-xl hover:scale-125 transition-transform"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>

                    {/* Comments List */}
                    <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
                      {(comments[post.id] || []).map(c => (
                        <div key={c.id} className="flex gap-2">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${c.author_type === 'admin' ? 'bg-amber-400 text-[#0f2744]' : 'bg-gray-200 text-gray-600'}`}>
                            {c.author_name.charAt(0)}
                          </div>
                          <div className="flex-1 bg-gray-50 rounded-xl px-3 py-2">
                            <p className="text-xs font-bold text-[#0f2744] mb-0.5">
                              {c.author_name}
                              {c.author_type === 'admin' && <span className="mr-1 text-amber-500">👑</span>}
                            </p>
                            <p className="text-sm text-gray-700">{c.content}</p>
                            <p className="text-gray-400 text-xs mt-1">
                              {new Date(c.created_at).toLocaleTimeString('ar-YE', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Comment Input */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={commentInput[post.id] || ''}
                        onChange={e => setCommentInput(prev => ({ ...prev, [post.id]: e.target.value }))}
                        onKeyDown={e => { if (e.key === 'Enter') submitComment(post.id); }}
                        placeholder="اكتب تعليقك..."
                        className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#0f2744]"
                      />
                      <button
                        onClick={() => submitComment(post.id)}
                        className="w-10 h-10 bg-[#0f2744] text-white rounded-xl flex items-center justify-center hover:bg-[#1a3a5c] transition-colors flex-shrink-0"
                      >
                        <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {!isAdmin && (
          <div className="mt-8 text-center py-6 border-t border-gray-200">
            <p className="text-gray-400 text-xs">{SCHOOL_FULL_NAME} © {new Date().getFullYear()}</p>
            <KhalidBrand variant="minimal" className="justify-center mt-2" />
            <div className="flex gap-3 justify-center mt-3">
              <a href="/" className="text-[#0f2744] text-xs font-semibold hover:underline">🏫 الرئيسية</a>
              <a href="/student" className="text-[#0f2744] text-xs font-semibold hover:underline">🎓 بوابة الطلاب</a>
              <a href="/community" className="text-green-700 text-xs font-semibold hover:underline">🇾🇪 المجتمع</a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewsFeed;
