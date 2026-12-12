
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [filters, setFilters] = useState({
    name: "",
    venue: "",
    category: "",
    minPrice: "",
    maxPrice: "",
    startDate: "",
    endDate: "",
  });

  const navigate = useNavigate();

  const fetchEvents = async (searchFilters = filters) => {
    try {
      setLoading(true);
      setError("");

      const hasFilters = Object.values(searchFilters).some(
        (value) => value !== ""
      );

      const response = await api.get(
        hasFilters ? "/events/search" : "/events",
        { params: searchFilters }
      );

      setEvents(response.data.events);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setMessage("");
    fetchEvents();
  };

  const handleReset = () => {
    const emptyFilters = {
      name: "",
      venue: "",
      category: "",
      minPrice: "",
      maxPrice: "",
      startDate: "",
      endDate: "",
    };

    setFilters(emptyFilters);
    setMessage("");
    fetchEvents(emptyFilters);
  };

  const handleBooking = async (eventId, tickets) => {
    try {
      setMessage("");
      const response = await api.post(`/events/${eventId}/book`, {
        tickets: Number(tickets),
      });

      setMessage(response.data.message);
      fetchEvents();
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Booking failed"
      );
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <div className="min-h-screen bg-slate-100">
      <nav className="bg-slate-950 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">EventBook</h1>

        <div className="flex gap-4 items-center">
          <span className="hidden sm:block">
            Welcome, {user.name || "User"}
          </span>
          <button
            onClick={() => navigate("/bookings")}
            className="bg-blue-600 px-4 py-2 rounded-lg"
          >
            My Bookings
          </button>
          <button
            onClick={logout}
            className="bg-red-600 px-4 py-2 rounded-lg"
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <h2 className="text-3xl font-bold text-slate-900">
          Discover Events
        </h2>
        <p className="text-slate-600 mt-2">
          Find your next experience and book your tickets.
        </p>

        <form
          onSubmit={handleSearch}
          className="bg-white rounded-xl shadow p-5 mt-6 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <input
            name="name"
            value={filters.name}
            onChange={handleFilterChange}
            placeholder="Search event name"
            className="border rounded-lg p-3"
          />

          <input
            name="venue"
            value={filters.venue}
            onChange={handleFilterChange}
            placeholder="Search venue"
            className="border rounded-lg p-3"
          />

          <input
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
            placeholder="Category"
            className="border rounded-lg p-3"
          />

          <input
            type="number"
            name="minPrice"
            min="0"
            value={filters.minPrice}
            onChange={handleFilterChange}
            placeholder="Minimum price"
            className="border rounded-lg p-3"
          />

          <input
            type="number"
            name="maxPrice"
            min="0"
            value={filters.maxPrice}
            onChange={handleFilterChange}
            placeholder="Maximum price"
            className="border rounded-lg p-3"
          />

          <input
            type="date"
            name="startDate"
            value={filters.startDate}
            onChange={handleFilterChange}
            className="border rounded-lg p-3"
          />

          <input
            type="date"
            name="endDate"
            value={filters.endDate}
            onChange={handleFilterChange}
            className="border rounded-lg p-3"
          />

          <div className="flex gap-3 md:col-span-2">
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg"
            >
              Search
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="bg-slate-200 px-6 py-3 rounded-lg"
            >
              Reset
            </button>
          </div>
        </form>

        {message && (
          <p className="mt-5 p-3 bg-blue-100 text-blue-800 rounded-lg">
            {message}
          </p>
        )}

        {error && (
          <p className="mt-5 text-red-600">{error}</p>
        )}

        <h3 className="text-xl font-bold mt-8 mb-5">
          Upcoming Events ({events.length})
        </h3>

        {loading ? (
          <p>Loading events...</p>
        ) : events.length === 0 ? (
          <p className="bg-white p-6 rounded-xl">
            No upcoming events found.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onBook={handleBooking}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function EventCard({ event, onBook }) {
  const [tickets, setTickets] = useState(1);
  const soldOut = event.available_seats <= 0;
  const pastEvent = new Date(event.event_date) <= new Date();

  return (
    <div className="bg-white rounded-xl shadow hover:shadow-lg p-6">
      <span className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
        {event.category}
      </span>

      <h3 className="text-xl font-bold mt-4">
        {event.name}
      </h3>

      <p className="text-slate-600 mt-2">
        Venue: {event.venue}
      </p>

      <p className="text-slate-600 mt-1">
        Date: {new Date(event.event_date).toLocaleString()}
      </p>

      <p className="font-bold text-blue-700 text-lg mt-3">
        ₹{event.ticket_price} / ticket
      </p>

      <p className="text-sm text-slate-500 mt-2">
        Available seats: {event.available_seats}
      </p>

      <div className="mt-4 flex gap-3">
        <input
          type="number"
          min="1"
          max={event.available_seats}
          value={tickets}
          onChange={(e) => setTickets(e.target.value)}
          className="w-24 border rounded-lg p-2"
          disabled={soldOut || pastEvent}
        />

        <button
          onClick={() => onBook(event.id, tickets)}
          disabled={
            soldOut ||
            pastEvent ||
            !Number.isInteger(Number(tickets)) ||
            Number(tickets) < 1 ||
            Number(tickets) > event.available_seats
          }
          className="flex-1 bg-blue-600 text-white rounded-lg p-2 disabled:bg-slate-400"
        >
          {soldOut ? "Sold Out" : pastEvent ? "Event Ended" : "Book Tickets"}
        </button>
      </div>
    </div>
  );
}

export default Events;
