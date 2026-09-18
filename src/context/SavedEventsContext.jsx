
import React, { createContext, useContext, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { allEvents } from '../data/eventsData';

const SavedEventsContext = createContext(null);

export function SavedEventsProvider({ children }) {
  // Booked tickets state synced with browser storage
  const [tickets, setTickets] = useLocalStorage('nexus_tickets', [
    {
      ticketId: "TKT-8942",
      eventId: "on-1",
      eventTitle: "Mastaane Band by Radius Elevate",
      quantity: 2,
      tier: "General Student Pass",
      totalCost: 0,
      attendeeName: "Soumya Sharma",
      attendeeEmail: "soumya@campus.edu",
      bookedAt: new Date().toISOString()
    }
  ]);

  // Bookmarked / favorite event IDs synced with storage
  const [bookmarks, setBookmarks] = useLocalStorage('nexus_bookmarks', ['on-1', 'off-1', 'on-4']);

  // Hotel favorites synced with storage (replaces nexusFavorites)
  const [hotelFavorites, setHotelFavorites] = useLocalStorage('nexus_hotel_favorites', [1, 4, 16]);

  // Hotel bookings synced with storage (replaces nexusBooking)
  const [hotelBookings, setHotelBookings] = useLocalStorage('nexus_hotel_bookings', [
    {
      bookingId: "STAY-5021",
      hotelId: 16,
      hotelName: "JW Marriott Hotel Chandigarh",
      location: "Chandigarh",
      guestName: "Aarav Mehta",
      email: "aarav.cse@chitkara.edu.in",
      guests: 2,
      checkIn: "2026-09-25",
      checkOut: "2026-09-27",
      totalPrice: 10000,
      bookedAt: new Date().toISOString()
    }
  ]);

  // Register / Book tickets function
  const bookTickets = useCallback((bookingData) => {
    const newTicket = {
      ticketId: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      bookedAt: new Date().toISOString(),
      ...bookingData
    };

    setTickets((prev) => [newTicket, ...prev]);
    return newTicket;
  }, [setTickets]);

  // Cancel registration
  const cancelTicket = useCallback((ticketId) => {
    setTickets((prev) => prev.filter(t => t.ticketId !== ticketId));
  }, [setTickets]);

  // Toggle bookmark / favorite for events
  const toggleBookmark = useCallback((eventId) => {
    setBookmarks((prev) => {
      if (prev.includes(eventId)) {
        return prev.filter(id => id !== eventId);
      } else {
        return [...prev, eventId];
      }
    });
  }, [setBookmarks]);

  const isBookmarked = useCallback((eventId) => bookmarks.includes(eventId), [bookmarks]);

  // Hotel favorites
  const toggleHotelFavorite = useCallback((hotelId) => {
    const id = Number(hotelId);
    setHotelFavorites((prev) => {
      if (prev.includes(id)) {
        return prev.filter(item => item !== id);
      } else {
        return [...prev, id];
      }
    });
  }, [setHotelFavorites]);

  const isHotelFavorite = useCallback((hotelId) => hotelFavorites.includes(Number(hotelId)), [hotelFavorites]);

  // Hotel Booking
  const bookHotel = useCallback((reservationData) => {
    const newBooking = {
      bookingId: `STAY-${Math.floor(1000 + Math.random() * 9000)}`,
      bookedAt: new Date().toISOString(),
      ...reservationData
    };
    setHotelBookings((prev) => [newBooking, ...prev]);
    return newBooking;
  }, [setHotelBookings]);

  // Cancel Hotel Booking
  const cancelHotelBooking = useCallback((bookingId) => {
    setHotelBookings((prev) => prev.filter(b => b.bookingId !== bookingId));
  }, [setHotelBookings]);

  return (
    <SavedEventsContext.Provider
      value={{
        tickets,
        bookmarks,
        hotelFavorites,
        hotelBookings,
        bookTickets,
        cancelTicket,
        toggleBookmark,
        isBookmarked,
        toggleHotelFavorite,
        isHotelFavorite,
        bookHotel,
        cancelHotelBooking,
        allEvents
      }}
    >
      {children}
    </SavedEventsContext.Provider>
  );
}

export function useSavedEvents() {
  const context = useContext(SavedEventsContext);
  if (!context) {
    throw new Error("useSavedEvents must be used within SavedEventsProvider");
  }
  return context;
}
