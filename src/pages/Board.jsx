import { useEffect, useState } from 'react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import PostForm from '../components/PostForm';
import PostCard from '../components/PostCard';

export default function Board() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(50));
    const unsub = onSnapshot(q, { includeMetadataChanges: false }, (snap) => {
      setPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return unsub;
  }, []);

  return (
    <div className="page">
      <header className="site-header">
        <h1>🗒️ 오늘의 한 마디</h1>
        <p>익명으로 오늘 하루를 남겨보세요</p>
      </header>
      <main className="board-main">
        <PostForm />
        {loading ? (
          <div className="loading">불러오는 중...</div>
        ) : posts.length === 0 ? (
          <div className="empty">첫 번째 글을 남겨보세요! 👋</div>
        ) : (
          <div className="post-list">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
