import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  getDocs,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { deleteFromImageKit } from '../services/imagekit';

export function useBanners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchBanners = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, 'banners'));
      if (!snap.empty) {
        const list = [];
        for (const d of snap.docs) {
          if (d.id.startsWith('default_')) {
            // Automatically clean up legacy seeded default banners from Firestore
            deleteDoc(doc(db, 'banners', d.id)).catch(() => {});
          } else {
            list.push({ id: d.id, ...d.data() });
          }
        }
        list.sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
        setBanners(list);
      } else {
        setBanners([]);
      }
    } catch (err) {
      console.warn('Could not fetch banners from Firestore:', err);
      setBanners([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBanners();
  }, [fetchBanners]);

  const activeBanners = banners.filter((b) => b.isActive !== false);

  const addBanner = async (bannerData) => {
    const payload = {
      badge: String(bannerData.badge || '').trim(),
      eyebrow: String(bannerData.eyebrow || '').trim(),
      title: String(bannerData.title || '').trim(),
      desc: String(bannerData.desc || '').trim(),
      image: String(bannerData.image || '').trim(),
      link: String(bannerData.link || '/').trim(),
      order: Number(bannerData.order) || banners.length + 1,
      isActive: bannerData.isActive !== false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, 'banners'), payload);
    const newBanner = { id: docRef.id, ...payload };
    setBanners((prev) => {
      const next = [...prev, newBanner].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
      return next;
    });
    return newBanner;
  };

  const updateBanner = async (id, bannerData) => {
    const docRef = doc(db, 'banners', id);
    const payload = {
      ...bannerData,
      order: Number(bannerData.order) || 1,
      updatedAt: serverTimestamp(),
    };
    delete payload.id;

    await updateDoc(docRef, payload);
    setBanners((prev) => {
      const next = prev.map((b) => (b.id === id ? { ...b, ...bannerData } : b));
      next.sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
      return next;
    });
  };

  const deleteBanner = async (id) => {
    try {
      const bannerToDelete = banners.find((b) => b.id === id);
      if (bannerToDelete?.image) {
        deleteFromImageKit(bannerToDelete.image).catch(() => {});
      }
      await deleteDoc(doc(db, 'banners', id));
    } catch (e) {
      console.warn('Firestore banner delete failed (may be demo id):', e);
    }
    setBanners((prev) => {
      const next = prev.filter((b) => b.id !== id);
      return next;
    });
  };

  return {
    banners,
    activeBanners,
    loading,
    fetchBanners,
    addBanner,
    updateBanner,
    deleteBanner,
  };
}
