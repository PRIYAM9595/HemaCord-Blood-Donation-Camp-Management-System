import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { authStore } from "./authStore";
import { demoUsers } from "./data";
import { formatDate } from "./utils";
import { PageHero } from "../components/PageHero";
import { LogoutButton, SectionHead, StatCard } from "./components";
import { Reveal } from "../components/Reveal";

export function DonorDashboard() {
  const a = authStore.get() || demoUsers.donor;
  const [profile, setProfile] = useState(null);
  const [upcoming, setUpcoming] = useState([]);
  const [appointments, setAppointments] = useState({});
  const [error, setError] = useState("");
  const [busyCampId, setBusyCampId] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [me, camps, myAppts] = await Promise.all([
          apiRequest("/api/donors/me"),
          apiRequest("/api/camps?status=Upcoming"),
          apiRequest("/api/appointments/me"),
        ]);
        if (!active) return;
        setProfile(me);
        const sorted = [...camps].sort(
          (x, y) =>
            (x.city === me.city ? -1 : 0) - (y.city === me.city ? -1 : 0) ||
            x.date.localeCompare(y.date),
        );
        setUpcoming(sorted);
        const map = {};
        for (const appt of myAppts) {
          if (appt.bookingStatus === "booked") {
            map[appt.campId] = appt.id;
          }
        }
        setAppointments(map);
      } catch (err) {
        if (active) setError(err.message);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const donor = profile || a;
  const history = profile?.history || [];
  const total = profile?.totalUnits ?? 0;
  const eligible = profile?.eligibility?.eligible ?? true;
  const days = profile?.eligibility?.daysRemaining ?? 0;
  const nextDate = profile?.eligibility?.nextEligibleDate;

  async function toggleBooking(campId) {
    setError("");
    setBusyCampId(campId);
    try {
      const existingApptId = appointments[campId];
      if (existingApptId) {
        await apiRequest(`/api/appointments/${existingApptId}/cancel`, {
          method: "PATCH",
        });
        setAppointments((prev) => {
          const copy = { ...prev };
          delete copy[campId];
          return copy;
        });
      } else {
        const created = await apiRequest("/api/appointments", {
          method: "POST",
          body: JSON.stringify({ campId, timeSlot: "10:00 AM - 11:00 AM" }),
        });
        setAppointments((prev) => ({ ...prev, [campId]: created.id }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyCampId("");
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Donor Dashboard"
        title={"Welcome back, " + donor.name.split(" ")[0]}
        subtitle="Thank you for being a lifesaver. Here is a look at your giving journey with HemaCord."
      >
        <LogoutButton />
      </PageHero>
      <section className="section">
        <div className="container">
          {error && (
            <div className="hc-err" role="alert" style={{ marginBottom: "1rem" }}>
              {error}
            </div>
          )}
          <div className="hc-stats">
            <StatCard label="Donations made" value={total} sub="Since you joined" />
            <StatCard
              label="Lives you can impact"
              value={"Up to " + total * 3}
              sub="1 unit helps up to 3 patients"
            />
            <StatCard label="Blood group" value={donor.group || "–"} sub={donor.city || ""} />
            <StatCard
              label="Next eligible date"
              value={eligible ? "Now" : nextDate ? formatDate(nextDate) : "Now"}
              sub={eligible ? "You can donate today" : "In " + days + " days"}
            />
          </div>

          <div className={"hc-banner " + (eligible ? "ok" : "wait")}>
            <div>
              <strong>
                {eligible ? "You are eligible to donate!" : "Recovering well — thank you!"}
              </strong>
              <p>
                {eligible
                  ? "It has been more than 3 months since your last donation. Pick an upcoming camp below and book your slot."
                  : "You can donate whole blood again every 3 months. We will remind you when the date is close."}
              </p>
            </div>
          </div>

          <div className="hc-two">
            <Reveal className="hc-card">
              <SectionHead title="Your donation history" />
              <div className="hc-table-wrap">
                <table className="hc-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Camp</th>
                      <th>City</th>
                      <th>Blood bank</th>
                      <th>Units</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...history].reverse().map((item) => (
                      <tr key={item.id || item.date}>
                        <td>{formatDate(item.date)}</td>
                        <td>{item.camp}</td>
                        <td>{item.city}</td>
                        <td>{item.bank}</td>
                        <td>{item.units}</td>
                      </tr>
                    ))}
                    {history.length === 0 && (
                      <tr>
                        <td colSpan="5" className="hc-empty">
                          No donations recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Reveal>
            <Reveal className="hc-card" delay={120}>
              <SectionHead title="My details" />
              <dl className="hc-dl">
                <div>
                  <dt>Name</dt>
                  <dd>{donor.name}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{donor.email}</dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>{donor.phone || "–"}</dd>
                </div>
                <div>
                  <dt>City</dt>
                  <dd>{donor.city || "–"}</dd>
                </div>
                <div>
                  <dt>Blood group</dt>
                  <dd>{donor.group || "–"}</dd>
                </div>
              </dl>
            </Reveal>
          </div>

          <SectionHead eyebrow="Be a hero again" title="Upcoming camps near you" />
          <div className="hc-camps">
            {upcoming.map((item) => {
              const near = item.city === donor.city;
              const isBooked = Boolean(appointments[item.id]);
              return (
                <Reveal key={item.id} className="hc-camp">
                  <div className="hc-camp__top">
                    <div>
                      <h3>{item.name}</h3>
                      <p>
                        {item.org} · {item.city}
                      </p>
                    </div>
                    {near && <span className="hc-pill">In your city</span>}
                  </div>
                  <p className="hc-camp__date">{formatDate(item.date)}</p>
                  <button
                    className={"btn btn--sm " + (isBooked ? "btn--ghost" : "btn--primary")}
                    disabled={busyCampId === item.id}
                    onClick={() => toggleBooking(item.id)}
                  >
                    {busyCampId === item.id
                      ? "Updating…"
                      : isBooked
                        ? "Registered ✓ (tap to cancel)"
                        : "Register for this camp"}
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
