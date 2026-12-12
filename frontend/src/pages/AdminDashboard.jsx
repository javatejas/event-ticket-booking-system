
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const initialForm = {
  event_code: "",
  name: "",
  venue: "",
  category: "",
  event_date: "",
  ticket_price: "",
  total_seats: "",
};

function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchEvents = async () => {
    try {
      const response = await api.get("/events");
      setEvents(response.data.events);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load events");
    }
  };

  useEffect(() => {
    if (user.role !== "admin") {
      navigate("/login");
      return;
    }

    fetchEvents();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const data = {
        ...form,
        ticket_price: Number(form.ticket_price),
        total_seats: Number(form.total_seats),
      };

      if (editingId) {
        await api.put(`/events/${editingId}`, data);
        setMessage("Event updated successfully");
      } else {
        await api.post("/events", data);
        setMessage("Event created successfully");
      }

      setForm(initialForm);
      setEditingId(null);
      fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (event) => {
    setEditingId(event.id);

    setForm({
      event_code: event.event_code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      event_date: event.event_date.slice(0, 16),
      ticket_price: event.ticket_price,
      total_seats: event.total_seats,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    try {
      await api.delete(`/events/${id}`);
      setMessage("Event deleted successfully");
      fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  const handleAddSeats = async (id) => {
    const seats = window.prompt("Enter the number of seats to add:");

    if (seats === null) return;

    const count = Number(seats);

    if (!Number.isInteger(count) || count < 1) {
      setError("Please enter a positive whole number");
      return;
    }

    try {
      await api.post(`/events/${id}/add-seats`, { seats: count });
      setMessage("Seats added successfully");
      fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to add seats");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <nav className="bg-slate-950 text-white p-4 flex justify-between">
        <h1 className="text-xl font-bold">EventBook Admin</h1>

        <button
          onClick={handleLogout}
          className="bg-red-600 px-4 py-2 rounded-lg"
        >
          Logout
        </button>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <h2 className="text-3xl font-bold">Admin Dashboard</h2>

        <p className="text-slate-600 mt-2">
          Manage your events and ticket availability.
        </p>

        {message && (
          <p className="bg-green-100 text-green-800 p-3 rounded-lg mt-5">
            {message}
          </p>
        )}

        {error && (
          <p className="bg-red-100 text-red-700 p-3 rounded-lg mt-5">
            {error}
          </p>
        )}

        <section className="bg-white p-6 rounded-xl shadow mt-6">
          <h3 className="text-xl font-bold mb-5">
            {editingId ? "Update Event" : "Create New Event"}
          </h3>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input
              name="event_code"
              value={form.event_code}
              onChange={handleChange}
              placeholder="Event Code"
              required
              disabled={Boolean(editingId)}
              className="border rounded-lg p-3"
            />

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Event Name"
              required
              className="border rounded-lg p-3"
            />

            <input
              name="venue"
              value={form.venue}
              onChange={handleChange}
              placeholder="Venue"
              required
              className="border rounded-lg p-3"
            />

            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="Category"
              required
              className="border rounded-lg p-3"
            />

            <input
              type="datetime-local"
              name="event_date"
              value={form.event_date}
              onChange={handleChange}
              required
              className="border rounded-lg p-3"
            />

            <input
              type="number"
              name="ticket_price"
              value={form.ticket_price}
              onChange={handleChange}
              placeholder="Ticket Price"
              min="0"
              required
              className="border rounded-lg p-3"
            />

            <input
              type="number"
              name="total_seats"
              value={form.total_seats}
              onChange={handleChange}
              placeholder="Total Seats"
              min="1"
              required
              className="border rounded-lg p-3"
            />

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-3 rounded-lg"
              >
                {editingId ? "Update Event" : "Create Event"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(initialForm);
                  }}
                  className="bg-slate-300 px-5 py-3 rounded-lg"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        <h3 className="text-2xl font-bold mt-9 mb-5">
          Manage Events ({events.length})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {events.map((event) => (
            <div key={event.id} className="bg-white rounded-xl shadow p-6">
              <h4 className="text-xl font-bold">{event.name}</h4>

              <p className="text-slate-600 mt-2">
                {event.venue} | {event.category}
              </p>

              <p className="mt-2">
                Price: ₹{event.ticket_price}
              </p>

              <p className="mt-1">
                Total seats: {event.total_seats}
              </p>

              <p className="mt-1">
                Available seats: {event.available_seats}
              </p>

              <div className="flex flex-wrap gap-2 mt-5">
                <button
                  onClick={() => handleEdit(event)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleAddSeats(event.id)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg"
                >
                  Add Seats
                </button>

                <button
                  onClick={() => handleDelete(event.id)}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
