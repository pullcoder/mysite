import { useEffect } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

export function useVisitorLog() {
  useEffect(() => {
    const log = async () => {
      try {
        const res = await fetch('https://api.ipify.org?format=json');
        const { ip } = await res.json();
        await addDoc(collection(db, 'visitors'), {
          ip,
          userAgent: navigator.userAgent,
          referrer: document.referrer || 'direct',
          path: window.location.pathname,
          visitedAt: serverTimestamp(),
        });
      } catch {
        // IP API 실패 시 IP 없이 기록
        await addDoc(collection(db, 'visitors'), {
          ip: 'unknown',
          userAgent: navigator.userAgent,
          referrer: document.referrer || 'direct',
          path: window.location.pathname,
          visitedAt: serverTimestamp(),
        }).catch(() => {});
      }
    };
    log();
  }, []);
}
