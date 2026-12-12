
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  const fetchBookings = async () => {
    try {
      const response = await api.get("/bookings/me");
      setBookings(response.data.bookings);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load bookings"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      const response = await api.post(
        `/bookings/${bookingId}/cancel`
      );

      setMessage(response.data.message);
      fetchBookings();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Cancellation failed"
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <nav className="bg-slate-950 text-white p-4 flex justify-between">
        <h1 className="text-xl font-bold">EventBook</h1>

        <button
          onClick={() => navigate("/events")}
          className="bg-blue-600 px-4 py-2 rounded-lg"
        >
          Back to Events
        </button>
      </nav>

      <main className="max-w-5xl mx-auto p-6">
        <h2 className="text-3xl font-bold">
          My Bookings
        </h2>

        <p className="text-slate-600 mt-2">
          Manage your event tickets.
        </p>

        {message && (
          <p className="bg-blue-100 text-blue-800 p-3 rounded-lg mt-5">
            {message}
          </p>
        )}

        {loading ? (
          <p className="mt-6">Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <div className="bg-white p-8 rounded-xl mt-6">
            No bookings found.
          </div>
        ) : (
          <div className="grid gap-5 mt-6">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-white rounded-xl shadow p-6"
              >
                <div className="flex justify-between flex-wrap gap-3">
                  <h3 className="text-xl font-bold">
                    {booking.event_name}
                  </h3>

                  <span
                    className={`px-3 py-1 rounded-full text-sm ${
                      booking.status === "confirmed"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>

                <p className="text-slate-600 mt-3">
                  Venue: {booking.venue}
                </p>

                <p className="text-slate-600 mt-1">
                  Event date: {new Date(
                    booking.event_date
                  ).toLocaleString()}
                </p>

                <p className="mt-2">
                  Tickets: {booking.tickets}
                </p>

                <p className="font-bold text-blue-700 mt-2">
                  Total: ₹{booking.total_price}
                </p>

                {booking.status === "confirmed" && (
                  <button
                    onClick={() => handleCancel(booking.id)}
                    className="bg-red-600 text-white px-5 py-2 rounded-lg mt-4 hover:bg-red-700"
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default MyBookings;
