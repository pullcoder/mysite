import { useEffect, useState } from 'react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

function formatDate(ts) {
  if (!ts) return '기록 중...';
  try {
    return ts.toDate().toLocaleString('ko-KR');
  } catch {
    return '-';
  }
}

function parseBrowser(ua) {
  if (ua.includes('Chrome') && !ua.includes('Edg')) return 'Chrome';
  if (ua.includes('Firefox')) return 'Firefox';
  if (ua.includes('Safari') && !ua.includes('Chrome')) return 'Safari';
  if (ua.includes('Edg')) return 'Edge';
  return 'Other';
}

function parseOS(ua) {
  if (ua.includes('Windows')) return 'Windows';
  if (ua.includes('Mac')) return 'Mac';
  if (ua.includes('Android')) return 'Android';
  if (ua.includes('iPhone') || ua.includes('iPad')) return 'iOS';
  if (ua.includes('Linux')) return 'Linux';
  return 'Other';
}

export default function Admin() {
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, today: 0, ips: 0 });

  useEffect(() => {
    const q = query(collection(db, 'visitors'), orderBy('visitedAt', 'desc'), limit(200));
    const unsub = onSnapshot(q, { includeMetadataChanges: true }, (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, _pending: d.metadata.hasPendingWrites, ...d.data() }));
      setVisitors(data);

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayCount = data.filter((v) => v.visitedAt?.toDate() >= today).length;
      const uniqueIps = new Set(data.map((v) => v.ip)).size;
      setStats({ total: data.length, today: todayCount, ips: uniqueIps });
      setLoading(false);
    });
    return unsub;
  }, []);

  return (
    <div className="page">
      <header className="site-header">
        <h1>📊 방문자 로그</h1>
        <p>사이트 방문 기록</p>
      </header>
      <main className="admin-main">
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">전체 방문</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.today}</div>
            <div className="stat-label">오늘 방문</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.ips}</div>
            <div className="stat-label">고유 IP</div>
          </div>
        </div>

        {loading ? (
          <div className="loading">불러오는 중...</div>
        ) : visitors.length === 0 ? (
          <div className="empty">방문 기록이 없습니다.<br/>Firestore 보안 규칙을 확인해주세요.</div>
        ) : (
          <div className="table-wrap">
            <table className="visitor-table">
              <thead>
                <tr>
                  <th>시각</th>
                  <th>IP</th>
                  <th>브라우저</th>
                  <th>OS</th>
                  <th>유입경로</th>
                  <th>경로</th>
                </tr>
              </thead>
              <tbody>
                {visitors.map((v) => (
                  <tr key={v.id} className={v._pending ? 'row-pending' : ''}>
                    <td>{formatDate(v.visitedAt)}</td>
                    <td className="mono">{v.ip}</td>
                    <td>{parseBrowser(v.userAgent || '')}</td>
                    <td>{parseOS(v.userAgent || '')}</td>
                    <td className="referrer">{v.referrer || 'direct'}</td>
                    <td className="mono">{v.path}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
