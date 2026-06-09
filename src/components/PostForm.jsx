import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const DAILY_LIMIT = 5;
const STORAGE_KEY = 'post_timestamps';

function getTodayCount() {
  const today = new Date().toDateString();
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  return stored.filter((t) => new Date(t).toDateString() === today).length;
}

function recordPost() {
  const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  const today = new Date().toDateString();
  const filtered = stored.filter((t) => new Date(t).toDateString() === today);
  filtered.push(new Date().toISOString());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export default function PostForm({ onPosted }) {
  const [content, setContent] = useState('');
  const [nickname, setNickname] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [todayCount, setTodayCount] = useState(getTodayCount);

  const remaining = DAILY_LIMIT - todayCount;
  const isBlocked = remaining <= 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isBlocked) return;
    const text = content.trim();
    if (!text) return;
    setLoading(true);
    setError('');
    try {
      await addDoc(collection(db, 'posts'), {
        content: text,
        nickname: nickname.trim() || '익명',
        likes: 0,
        createdAt: serverTimestamp(),
      });
      recordPost();
      setTodayCount(getTodayCount());
      setContent('');
      setNickname('');
      onPosted?.();
    } catch (err) {
      setError(`오류: ${err.code || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <div className="form-top">
        <input
          className="input-nickname"
          placeholder="닉네임 (선택)"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          maxLength={20}
          disabled={isBlocked}
        />
        <span className={`daily-limit${isBlocked ? ' blocked' : ''}`}>
          오늘 {remaining > 0 ? `${remaining}개 남음` : '작성 한도 초과'}
        </span>
      </div>
      <textarea
        className="input-content"
        placeholder={isBlocked ? '오늘 작성 한도(5개)에 도달했어요. 내일 다시 만나요! 👋' : '오늘 하루 어땠나요? 익명으로 남겨보세요 ✉️'}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        maxLength={500}
        rows={7}
        required
        disabled={isBlocked}
      />
      {error && <p className="form-error">{error}</p>}
      <div className="form-footer">
        <span className="char-count">{content.length}/500</span>
        <button type="submit" disabled={loading || !content.trim() || isBlocked}>
          {loading ? '올리는 중...' : '게시하기'}
        </button>
      </div>
    </form>
  );
}
