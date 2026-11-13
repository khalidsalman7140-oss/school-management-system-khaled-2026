import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { SCHOOL_FULL_NAME, DEVELOPER } from '@/constants';

// ══════════════════════════════════════════════════════════════════
// 💬 YEMENI COMMUNITY CHAT — WhatsApp-style group chat
// Email OTP verification required to join
// Supports: text, images, audio, emoji, stickers
// ══════════════════════════════════════════════════════════════════

interface Member {
  id: string;
  email: string;
  name: string;
  display_name: string | null;
  is_verified: boolean;
  is_banned: boolean;
  role: string;
  avatar_color: string;
  joined_at: string;
  last_seen_at: string;
}

interface Message {
  id: string;
  user_email: string;
  user_name: string;
  user_verified: boolean;
  content: string | null;
  media_url: string | null;
  media_type: string;
  emoji_reaction: string | null;
  reply_to: string | null;
  is_deleted: boolean;
  created_at: string;
}

type AuthStep = 'login' | 'verify' | 'chat';

const STICKERS = ['🎉', '❤️', '🔥', '👏', '😂', '😍', '🤩', '💪', '🌟', '🎊', '🤝', '🙏', '✌️', '👑', '🇾🇪'];
const EMOJIS = ['😊', '😂', '❤️', '👍', '👏', '🎉', '🔥', '💯', '✅', '😍', '🤩', '😢', '😡', '🤔', '💪'];
const COLORS = ['#0f2744', '#1a6b3c', '#7c3aed', '#dc2626', '#d97706', '#0891b2', '#be185d'];

const CommunityChat: React.FC = () => {
  const [step, setStep] = useState<AuthStep>('login');
  const [member, setMember] = useState<Member | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showMembers, setShowMembers] = useState(false);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [pollInterval, setPollInterval] = useState<ReturnType<typeof setInterval> | null>(null);

  // Register form
  const [regForm, setRegForm] = useState({ email: '', name: '' });
  const [otpInput, setOtpInput] = useState('');
  const [registering, setRegistering] = useState(false);

  // Admin panel
  const isAdmin = member?.role === 'admin' || member?.email === DEVELOPER.email;

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<MediaRecorder | null>(null);
  const [recording, setRecording] = useState(false);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);

  useEffect(() => {
    // Check saved session
    const saved = localStorage.getItem('community_member');
    if (saved) {
      try {
        const m = JSON.parse(saved);
        if (m.is_verified) {
          setMember(m);
          setStep('chat');
          loadMessages();
          loadMembers();
        }
      } catch { /* skip */ }
    }
  }, []);

  useEffect(() => {
    if (step === 'chat') {
      loadMessages();
      loadMembers();
      // Poll for new messages every 3 seconds
      const interval = setInterval(loadMessages, 3000);
      setPollInterval(interval);
      return () => clearInterval(interval);
    }
  }, [step]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadMessages = async () => {
    const { data } = await supabase
      .from('community_messages')
      .select('*')
      .eq('is_deleted', false)
      .order('created_at', { ascending: true })
      .limit(100);
    if (data) setMessages(data);
  };

  const loadMembers = async () => {
    const { data } = await supabase
      .from('community_members')
      .select('*')
      .eq('is_verified', true)
      .order('last_seen_at', { ascending: false });
    if (data) setMembers(data);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regForm.email.trim() || !regForm.name.trim()) return;
    setRegistering(true);

    // Check if already member
    const { data: existing } = await supabase
      .from('community_members')
      .select('*')
      .eq('email', regForm.email.toLowerCase().trim())
      .maybeSingle();

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];

    if (existing) {
      // Update OTP
      await supabase.from('community_members').update({ otp_code: otp, otp_expires_at: expires }).eq('id', existing.id);
    } else {
      // Insert new
      await supabase.from('community_members').insert({
        email: regForm.email.toLowerCase().trim(),
        name: regForm.name.trim(),
        display_name: regForm.name.trim(),
        otp_code: otp,
        otp_expires_at: expires,
        avatar_color: color,
        is_verified: false,
      });
    }

    // Send OTP via OnSpace AI edge function or show in demo
    try {
      await supabase.functions.invoke('onspace-ai', {
        body: {
          type: 'email',
          to: regForm.email,
          subject: 'رمز التحقق — مجتمع مدرسة الإخلاص',
          html: `<div dir="rtl" style="font-family:Cairo,sans-serif;padding:20px;background:#0f2744;color:white;border-radius:12px">
            <h2 style="color:#f59e0b">مرحباً ${regForm.name}!</h2>
            <p>رمز التحقق الخاص بك للانضمام لمجتمع مدرسة الإخلاص:</p>
            <div style="font-size:36px;font-weight:900;color:#f59e0b;text-align:center;padding:20px;background:rgba(255,255,255,0.1);border-radius:8px;letter-spacing:8px">${otp}</div>
            <p style="color:#93c5fd;font-size:12px">ينتهي خلال 10 دقائق</p>
          </div>`,
        }
      });
      toast.success('📧 تم إرسال رمز التحقق على بريدك الإلكتروني');
    } catch {
      // Demo mode: show OTP in toast
      toast.success(`📧 رمز التحقق الخاص بك: ${otp} (وضع التجريب)`);
    }

    setStep('verify');
    setRegistering(false);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: m } = await supabase
      .from('community_members')
      .select('*')
      .eq('email', regForm.email.toLowerCase().trim())
      .eq('otp_code', otpInput.trim())
      .maybeSingle();

    if (!m) {
      toast.error('رمز التحقق غير صحيح');
      setLoading(false);
      return;
    }
    if (m.is_banned) {
      toast.error('تم حظر هذا الحساب');
      setLoading(false);
      return;
    }
    if (new Date(m.otp_expires_at) < new Date()) {
      toast.error('رمز التحقق منتهي الصلاحية، أعد التسجيل');
      setLoading(false);
      return;
    }

    // Verify the member
    await supabase.from('community_members').update({ is_verified: true, last_seen_at: new Date().toISOString(), otp_code: null }).eq('id', m.id);

    const updated = { ...m, is_verified: true };
    setMember(updated);
    localStorage.setItem('community_member', JSON.stringify(updated));
    setStep('chat');
    toast.success(`✅ مرحباً ${m.name}! انضممت للمجتمع اليمني`);
    setLoading(false);
  };

  const sendMessage = async (content: string, mediaUrl?: string, mediaType = 'text') => {
    if (!member || (!content.trim() && !mediaUrl)) return;
    setSending(true);

    await supabase.from('community_messages').insert({
      user_email: member.email,
      user_name: member.display_name || member.name,
      user_verified: member.is_verified,
      content: content.trim() || null,
      media_url: mediaUrl || null,
      media_type: mediaType,
      reply_to: replyTo?.id || null,
    });

    // Update last seen
    await supabase.from('community_members').update({ last_seen_at: new Date().toISOString() }).eq('id', member.id);

    setInput('');
    setReplyTo(null);
    setSending(false);
    loadMessages();
  };

  const handleSend = () => sendMessage(input);

  const handleSendEmoji = (emoji: string) => {
    sendMessage(emoji, undefined, 'emoji');
    setShowEmoji(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !member) return;
    setUploadingMedia(true);

    const ext = file.name.split('.').pop();
    const path = `community/${Date.now()}_${member.id}.${ext}`;
    const { error } = await supabase.storage.from('school-files').upload(path, file, { upsert: true });

    if (!error) {
      const { data } = supabase.storage.from('school-files').getPublicUrl(path);
      const mediaType = file.type.startsWith('image') ? 'image' : file.type.startsWith('audio') ? 'audio' : 'file';
      await sendMessage('', data.publicUrl, mediaType);
    } else {
      toast.error('خطأ في رفع الملف');
    }
    setUploadingMedia(false);
  };

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
    if (!stream) { toast.error('لا يمكن الوصول للميكروفون'); return; }

    const recorder = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    recorder.ondataavailable = e => chunks.push(e.data);
    recorder.onstop = async () => {
      const blob = new Blob(chunks, { type: 'audio/webm' });
      const file = new File([blob], `voice_${Date.now()}.webm`, { type: 'audio/webm' });
      if (!member) return;
      setUploadingMedia(true);
      const path = `community/voice_${Date.now()}_${member.id}.webm`;
      const { error } = await supabase.storage.from('school-files').upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from('school-files').getPublicUrl(path);
        await sendMessage('🎤 رسالة صوتية', data.publicUrl, 'audio');
      }
      setUploadingMedia(false);
      stream.getTracks().forEach(t => t.stop());
    };
    recorder.start();
    audioRef.current = recorder;
    setAudioChunks([]);
    setRecording(true);
  };

  const stopRecording = () => {
    audioRef.current?.stop();
    setRecording(false);
  };

  const deleteMessage = async (id: string) => {
    await supabase.from('community_messages').update({ is_deleted: true }).eq('id', id);
    loadMessages();
  };

  const banMember = async (email: string) => {
    await supabase.from('community_members').update({ is_banned: true }).eq('email', email);
    loadMembers();
    toast.success('تم حظر العضو');
  };

  const logout = () => {
    localStorage.removeItem('community_member');
    setMember(null);
    setStep('login');
    if (pollInterval) clearInterval(pollInterval);
  };

  const getInitials = (name: string) => name.substring(0, 1);

  const formatTime = (d: string) =>
    new Date(d).toLocaleTimeString('ar-YE', { hour: '2-digit', minute: '2-digit' });

  const isMine = (msg: Message) => msg.user_email === member?.email;

  const getRepliedMsg = (id: string | null) =>
    id ? messages.find(m => m.id === id) : null;

  // ─── Login / Register screen ───
  if (step === 'login' || step === 'verify') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f2744] to-[#1a6b3c] p-4" dir="rtl">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-4xl mb-4 shadow-xl">🇾🇪</div>
            <h1 className="text-3xl font-black text-white mb-1">المجتمع اليمني</h1>
            <p className="text-blue-300">{SCHOOL_FULL_NAME}</p>
            <div className="mt-3 inline-block bg-green-500/20 border border-green-500/30 text-green-300 px-4 py-1.5 rounded-full text-xs font-semibold">
              🟢 {members.length} عضو نشط
            </div>
          </div>

          <div className="bg-white rounded-3xl p-7 shadow-2xl">
            {step === 'login' ? (
              <>
                <h2 className="text-xl font-black text-[#0f2744] mb-1">انضم للمجتمع</h2>
                <p className="text-gray-500 text-sm mb-5">سيُرسل رمز تحقق لبريدك الإلكتروني</p>
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">👤 اسمك الكامل *</label>
                    <input
                      type="text"
                      value={regForm.name}
                      onChange={e => setRegForm(p => ({ ...p, name: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0f2744]"
                      placeholder="مثال: محمد أحمد سلمان"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">📧 البريد الإلكتروني *</label>
                    <input
                      type="email"
                      value={regForm.email}
                      onChange={e => setRegForm(p => ({ ...p, email: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0f2744] font-mono"
                      placeholder="example@gmail.com"
                      dir="ltr"
                      required
                    />
                  </div>
                  <button type="submit" disabled={registering} className="w-full py-3.5 bg-[#0f2744] text-white rounded-xl font-black text-base hover:bg-[#1a3a5c] transition-colors disabled:opacity-60">
                    {registering ? '⏳ جاري الإرسال...' : '📨 إرسال رمز التحقق'}
                  </button>
                </form>
              </>
            ) : (
              <>
                <h2 className="text-xl font-black text-[#0f2744] mb-1">✅ تحقق من بريدك</h2>
                <p className="text-gray-500 text-sm mb-2">أدخل الرمز المرسل إلى:</p>
                <p className="text-[#0f2744] font-bold text-sm mb-5" dir="ltr">{regForm.email}</p>
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">🔐 رمز التحقق (6 أرقام)</label>
                    <input
                      type="text"
                      value={otpInput}
                      onChange={e => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="w-full px-4 py-4 border-2 border-gray-300 rounded-xl text-center text-3xl font-black tracking-widest focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400"
                      placeholder="• • • • • •"
                      dir="ltr"
                      maxLength={6}
                      required
                    />
                  </div>
                  <button type="submit" disabled={loading || otpInput.length < 6} className="w-full py-3.5 bg-green-600 text-white rounded-xl font-black text-base hover:bg-green-700 transition-colors disabled:opacity-60">
                    {loading ? '⏳ جاري التحقق...' : '🚀 دخول المجتمع'}
                  </button>
                  <button type="button" onClick={() => { setStep('login'); setOtpInput(''); }} className="w-full py-2.5 bg-gray-100 text-gray-600 rounded-xl font-semibold text-sm hover:bg-gray-200 transition-colors">
                    ← تغيير البريد الإلكتروني
                  </button>
                </form>
              </>
            )}
          </div>

          <div className="mt-5 text-center">
            <a href="/" className="text-blue-300 text-xs hover:text-white">🏫 الصفحة الرئيسية</a>
          </div>
        </div>
      </div>
    );
  }

  // ─── Chat screen ───
  return (
    <div className="flex flex-col h-screen bg-gray-100" dir="rtl">
      {/* Header */}
      <div className="bg-[#0f2744] text-white px-4 py-3 flex items-center gap-3 shadow-xl">
        <div className="w-10 h-10 rounded-xl bg-amber-400 flex items-center justify-center text-[#0f2744] font-black text-xl">🇾🇪</div>
        <div className="flex-1">
          <p className="font-black text-sm">المجتمع اليمني</p>
          <p className="text-blue-300 text-xs">{members.length} عضو • {SCHOOL_FULL_NAME}</p>
        </div>
        <button onClick={() => setShowMembers(!showMembers)} className="bg-white/10 hover:bg-white/20 rounded-lg p-2 text-xs transition-colors">
          👥 {members.length}
        </button>
        {isAdmin && (
          <span className="text-xs bg-amber-400 text-[#0f2744] px-2 py-1 rounded-lg font-bold">👑 مشرف</span>
        )}
        <button onClick={logout} className="bg-red-600/70 hover:bg-red-500 rounded-lg p-2 text-xs transition-colors">🚪</button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Messages area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Palestine Solidarity Banner */}
          <div className="bg-gradient-to-l from-green-800 to-black text-white px-4 py-2 flex items-center gap-3 shadow-sm">
            <span className="text-2xl">🇵🇸</span>
            <p className="text-xs font-bold leading-tight">فلسطين إسلامية، قضيتنا وهويتنا.. عهداً علينا نستردها</p>
            <span className="text-sm ml-auto">✊</span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%230f2744' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }}>
            {messages.map(msg => {
              const mine = isMine(msg);
              const replied = getRepliedMsg(msg.reply_to);
              return (
                <div key={msg.id} className={`flex gap-2 group ${mine ? 'flex-row-reverse' : ''}`}>
                  {!mine && (
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-black text-sm flex-shrink-0 self-end"
                      style={{ backgroundColor: members.find(m => m.email === msg.user_email)?.avatar_color || '#0f2744' }}>
                      {getInitials(msg.user_name)}
                    </div>
                  )}
                  <div className={`max-w-[75%] ${mine ? 'items-end' : 'items-start'} flex flex-col`}>
                    {!mine && (
                      <p className="text-xs font-bold text-[#0f2744] mb-0.5 px-1">
                        {msg.user_name}
                        {msg.user_verified && <span className="mr-1 text-blue-500">✓</span>}
                      </p>
                    )}
                    {replied && (
                      <div className={`text-xs px-2 py-1 rounded-t-lg border-r-4 border-amber-400 bg-gray-100 text-gray-600 max-w-full truncate ${mine ? 'self-end bg-blue-50 border-blue-400' : ''}`}>
                        ↩️ {replied.content || '📎 وسائط'}
                      </div>
                    )}
                    <div className={`rounded-2xl px-3 py-2 shadow-sm ${mine ? 'bg-[#0f2744] text-white rounded-tr-sm' : 'bg-white text-gray-800 rounded-tl-sm'} ${replied ? 'rounded-t-none' : ''}`}>
                      {msg.media_type === 'image' && msg.media_url && (
                        <img src={msg.media_url} alt="" className="max-w-xs rounded-xl mb-1 max-h-48 object-cover" />
                      )}
                      {msg.media_type === 'audio' && msg.media_url && (
                        <audio src={msg.media_url} controls className="max-w-full" style={{ height: '36px' }} />
                      )}
                      {msg.content && (
                        <p className="text-sm leading-relaxed whitespace-pre-line">{msg.content}</p>
                      )}
                    </div>
                    <div className={`flex items-center gap-2 mt-0.5 px-1 ${mine ? 'flex-row-reverse' : ''}`}>
                      <p className="text-xs text-gray-400">{formatTime(msg.created_at)}</p>
                      {/* Actions on hover */}
                      <div className="hidden group-hover:flex items-center gap-1">
                        <button onClick={() => setReplyTo(msg)} className="text-gray-400 hover:text-[#0f2744] text-xs p-0.5">↩️</button>
                        {(mine || isAdmin) && (
                          <button onClick={() => deleteMessage(msg.id)} className="text-gray-400 hover:text-red-500 text-xs p-0.5">🗑️</button>
                        )}
                        {isAdmin && !mine && (
                          <button onClick={() => banMember(msg.user_email)} className="text-gray-400 hover:text-red-600 text-xs p-0.5" title="حظر">⛔</button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Reply preview */}
          {replyTo && (
            <div className="bg-amber-50 border-t border-amber-200 px-4 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-amber-800">
                <span>↩️</span>
                <span className="font-semibold">{replyTo.user_name}:</span>
                <span className="truncate max-w-[200px]">{replyTo.content || '📎 وسائط'}</span>
              </div>
              <button onClick={() => setReplyTo(null)} className="text-amber-600 hover:text-red-500 font-bold text-sm">✕</button>
            </div>
          )}

          {/* Emoji panel */}
          {showEmoji && (
            <div className="bg-white border-t border-gray-200 p-3">
              <div className="mb-2">
                <p className="text-xs font-semibold text-gray-500 mb-1">ملصقات</p>
                <div className="flex flex-wrap gap-2">
                  {STICKERS.map(s => (
                    <button key={s} onClick={() => handleSendEmoji(s)} className="text-2xl hover:scale-125 transition-transform">{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1">إيموجي</p>
                <div className="flex flex-wrap gap-2">
                  {EMOJIS.map(e => (
                    <button key={e} onClick={() => setInput(prev => prev + e)} className="text-2xl hover:scale-125 transition-transform">{e}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Input bar */}
          <div className="bg-white border-t border-gray-200 px-3 py-2 flex items-center gap-2">
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*,audio/*" onChange={handleFileUpload} />

            <button onClick={() => setShowEmoji(!showEmoji)} className="w-9 h-9 rounded-xl bg-amber-50 hover:bg-amber-100 flex items-center justify-center text-lg transition-colors flex-shrink-0">
              😊
            </button>
            <button onClick={() => fileInputRef.current?.click()} disabled={uploadingMedia} className="w-9 h-9 rounded-xl bg-blue-50 hover:bg-blue-100 flex items-center justify-center text-lg transition-colors flex-shrink-0">
              {uploadingMedia ? '⏳' : '📎'}
            </button>
            <button
              onMouseDown={startRecording}
              onMouseUp={stopRecording}
              onTouchStart={startRecording}
              onTouchEnd={stopRecording}
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg transition-colors flex-shrink-0 ${recording ? 'bg-red-100 animate-pulse' : 'bg-gray-50 hover:bg-gray-100'}`}
            >
              🎤
            </button>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder="اكتب رسالتك..."
              className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-full text-sm outline-none focus:border-[#0f2744] focus:bg-white transition-colors"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || sending}
              className="w-10 h-10 bg-[#0f2744] text-white rounded-full flex items-center justify-center hover:bg-[#1a3a5c] transition-colors disabled:opacity-40 flex-shrink-0"
            >
              <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>

        {/* Members sidebar */}
        {showMembers && (
          <div className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-xl">
            <div className="bg-[#0f2744] text-white px-4 py-3">
              <p className="font-bold text-sm">👥 الأعضاء ({members.length})</p>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {members.map(m => (
                <div key={m.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-black text-base flex-shrink-0"
                    style={{ backgroundColor: m.avatar_color }}>
                    {getInitials(m.display_name || m.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-[#0f2744] truncate">
                      {m.display_name || m.name}
                      {m.role === 'admin' && <span className="mr-1 text-amber-500 text-xs">👑</span>}
                    </p>
                    <p className="text-xs text-gray-400 truncate" dir="ltr">{m.email.split('@')[0]}@...</p>
                  </div>
                  {isAdmin && m.email !== member?.email && (
                    <button onClick={() => banMember(m.email)} className="text-red-400 hover:text-red-600 text-xs" title="حظر">⛔</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommunityChat;
