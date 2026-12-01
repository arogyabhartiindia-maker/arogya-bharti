import { useState, useEffect, useCallback } from 'react';
import { collection, getDocs, doc, addDoc, updateDoc, deleteDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db } from '../services/firebase';
import { EventModel, getEventStatus } from '../models/EventModel';
import { deleteMultipleFromImageKit } from '../services/imagekit';

export function useEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      let snap;
      try {
        snap = await getDocs(query(collection(db, 'events'), orderBy('createdAt', 'desc')));
      } catch {
        snap = await getDocs(collection(db, 'events'));
      }
      const firestoreList = [];
      snap.forEach((docSnap) => {
        const model = EventModel.fromFirestore(docSnap);
        if (model) firestoreList.push(model);
      });
      firestoreList.sort(
        (a, b) => (b.createdAtDate?.getTime?.() || 0) - (a.createdAtDate?.getTime?.() || 0)
      );

      setEvents(firestoreList);
    } catch (err) {
      console.warn('Could not fetch events from Firestore:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const pastEvents = events.filter((e) => e.isPast);
  const currentEvents = events.filter((e) => e.isCurrent);
  const upcomingEvents = events.filter((e) => e.isUpcoming);

  const getEventById = (id) => {
    if (!id) return null;
    return events.find((e) => e.id === id) || null;
  };

  const addEvent = async (eventData) => {
    const computedType = eventData.eventDate ? getEventStatus(eventData.eventDate) : 'UPCOMING';
    const model = new EventModel({
      title: eventData.title,
      description: eventData.description,
      aboutText: eventData.aboutText || eventData.description,
      type: computedType,
      eventDate: eventData.eventDate ? new Date(eventData.eventDate) : new Date(),
      venue: eventData.venue || eventData.location || '',
      block: eventData.block || '',
      location: eventData.location,
      district: eventData.district,
      state: eventData.state,
      category: eventData.category || '',
      photos: eventData.photos || [],
      bannerUrl: eventData.bannerUrl,
      youtubeUrls: eventData.youtubeUrls || (eventData.videoUrl ? [eventData.videoUrl] : []),
      videoUrl: eventData.videoUrl || '',
      coordinator: eventData.coordinator || '',
      attendeesCount: Number(eventData.attendeesCount) || 0,
      highlights: Array.isArray(eventData.highlights)
        ? eventData.highlights
        : (eventData.highlights || '').split('\n').filter(Boolean),
    });

    const firestoreData = model.toFirestore({ isNew: true });
    const docRef = await addDoc(collection(db, 'events'), firestoreData);
    model.id = docRef.id;

    setEvents((prev) => [model, ...prev]);
    return model;
  };

  const updateEvent = async (id, eventData) => {
    const computedType = eventData.eventDate ? getEventStatus(eventData.eventDate) : 'UPCOMING';
    const docRef = doc(db, 'events', id);
    const payload = {
      title: eventData.title,
      description: eventData.description,
      aboutText: eventData.aboutText || eventData.description,
      type: computedType,
      eventDate: eventData.eventDate ? new Date(eventData.eventDate) : new Date(),
      venue: eventData.venue || eventData.location || '',
      block: eventData.block || '',
      location: eventData.location,
      district: eventData.district,
      state: eventData.state,
      category: eventData.category || '',
      photos: eventData.photos || [],
      bannerUrl: eventData.bannerUrl,
      youtubeUrls: eventData.youtubeUrls || (eventData.videoUrl ? [eventData.videoUrl] : []),
      videoUrl: eventData.videoUrl || '',
      coordinator: eventData.coordinator || '',
      updatedAt: serverTimestamp(),
    };

    try {
      await updateDoc(docRef, payload);
    } catch (e) {
      console.warn('Firestore event update fallback:', e);
    }

    setEvents((prev) =>
      prev.map((e) => {
        if (e.id === id) {
          return new EventModel({
            ...e,
            ...payload,
            eventDate: payload.eventDate,
          });
        }
        return e;
      })
    );
  };

  const deleteEvent = async (id) => {
    try {
      const eventToDelete = events.find((e) => e.id === id);
      if (eventToDelete) {
        const toDelete = [];
        if (eventToDelete.bannerUrl) toDelete.push(eventToDelete.bannerUrl);
        if (Array.isArray(eventToDelete.photos)) {
          eventToDelete.photos.forEach((p) => {
            const url = typeof p === 'string' ? p : p?.url;
            if (url) toDelete.push(url);
          });
        }
        if (toDelete.length > 0) {
          deleteMultipleFromImageKit(toDelete);
        }
      }
      await deleteDoc(doc(db, 'events', id));
    } catch (e) {
      console.warn('Firestore event delete fallback:', e);
    }
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  return {
    events,
    pastEvents,
    currentEvents,
    upcomingEvents,
    loading,
    fetchEvents,
    getEventById,
    addEvent,
    updateEvent,
    deleteEvent,
  };
}
