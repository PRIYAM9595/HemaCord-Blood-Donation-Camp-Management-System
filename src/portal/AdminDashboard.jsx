import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { formatDate, formatNumber } from "./utils";
import { PageHero } from "../components/PageHero";
import { BarChart, LogoutButton, SectionHead, StatCard } from "./components";

export function AdminDashboard() {
  const [tab, setTab] = useState("overview");
  const [qCamp, setQCamp] = useState("");
  const [city, setCity] = useState("All");
  const [qDonor, setQDonor] = useState("");
  const [overview, setOverview] = useState(null);
  const [allCamps, setAllCamps] = useState([]);
  const [allDonors, setAllDonors] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [reqs, setReqs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [ov, campsData, donorsData, orgsData, reqsData] = await Promise.all([
          apiRequest("/api/admin/overview"),
          apiRequest("/api/camps"),
          apiRequest("/api/donors"),
          apiRequest("/api/organizations"),
          apiRequest("/api/camp-requests"),
        ]);
        if (!active) return;
        setOverview(ov);
        setAllCamps(campsData);
        setAllDonors(donorsData);
        setOrgs(orgsData);
        setReqs(reqsData);
      } catch (err) {
        if (active) setError(err.message);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  async function decideRequest(id, status) {
    setError("");
    try {
      const result = await apiRequest(`/api/camp-requests/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          createCamp: status === "approved",
        }),
      });
      setReqs((prev) =>
        prev.map((entry) => (entry.id === id ? { ...entry, state: status } : entry)),
      );
      if (result?.createdCamp) {
        const updatedCamps = await apiRequest("/api/camps");
        setAllCamps(updatedCamps);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  const pending = reqs.filter((item) => item.state === "pending").length;
  const cities = ["All", ...Array.from(new Set(allCamps.map((item) => item.city)))];
  const camps = allCamps.filter(
    (item) =>
      (city === "All" || item.city === city) &&
      `${item.name} ${item.org}`.toLowerCase().includes(qCamp.toLowerCase()),
  );
  const donors = allDonors.filter((item) =>
    `${item.name} ${item.city} ${item.group}`.toLowerCase().includes(qDonor.toLowerCase()),
  );

  const byCity = (overview?.byCity || []).map((item) => ({
    label: item.label,
    a: item.crowd,
    b: item.units,
  }));
  const groups = overview?.byBloodGroup || [];
  const gmax = Math.max(1, ...groups.map((item) => item[1]));
  const stats = overview?.stats || {
    campsCompleted: 0,
    campsUpcoming: 0,
    totalCrowd: 0,
    unitsCollected: 0,
    registeredDonors: 0,
    organizations: 0,
    pendingRequests: pending,
  };

  const tabs = [
    ["overview", "Overview"],
    ["camps", "Camps"],
    ["donors", "Donors"],
    ["orgs", "Organisations"],
    ["requests", "Camp requests" + (pending ? " (" + pending + ")" : "")],
  ];

  return (
    <>
      <PageHero
        eyebrow="Admin Console"
        title="HemaCord Admin Dashboard"
        subtitle="Keep an eye on every camp, donor and organisation across the network."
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
          <div className="hc-tabs hc-tabs--scroll" role="tablist">
            {tabs.map(([id, l]) => (
              <button
                key={id}
                role="tab"
                aria-selected={tab === id}
                className={"hc-tab " + (tab === id ? "on" : "")}
                onClick={() => setTab(id)}
              >
                {l}
              </button>
            ))}
          </div>

          {tab === "overview" && (
            <>
              <div className="hc-stats hc-stats--6">
                <StatCard
                  label="Camps completed"
                  value={stats.campsCompleted}
                  sub={stats.campsUpcoming + " upcoming"}
                />
                <StatCard label="Total crowd" value={formatNumber(stats.totalCrowd)} />
                <StatCard label="Units collected" value={formatNumber(stats.unitsCollected)} />
                <StatCard label="Registered donors" value={stats.registeredDonors} sub="Live DB" />
                <StatCard label="Organisations" value={stats.organizations} />
                <StatCard label="Pending requests" value={pending} />
              </div>
              <div className="hc-two">
                <div className="hc-card">
                  <SectionHead title="City-wise crowd vs donations" />
                  <div className="hc-legend">
                    <span>
                      <i className="a" /> Crowd
                    </span>
                    <span>
                      <i className="b" /> Units
                    </span>
                  </div>
                  <BarChart rows={byCity} />
                </div>
                <div className="hc-card">
                  <SectionHead title="Units by blood group" />
                  <div className="hc-gbars">
                    {groups.map(([g, v]) => (
                      <div key={g}>
                        <span>{g}</span>
                        <div>
                          <i
                            style={{
                              width: (v / gmax) * 100 + "%",
                            }}
                          />
                        </div>
                        <site>{formatNumber(v)}</site>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === "camps" && (
            <div className="hc-card">
              <div className="hc-filters">
                <input
                  placeholder="Search camp or organisation…"
                  value={qCamp}
                  onChange={(event) => setQCamp(event.target.value)}
                />
                <select value={city} onChange={(event) => setCity(event.target.value)}>
                  {cities.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>
              <div className="hc-table-wrap">
                <table className="hc-table">
                  <thead>
                    <tr>
                      <th>Camp</th>
                      <th>Organisation</th>
                      <th>City</th>
                      <th>Date</th>
                      <th>Crowd</th>
                      <th>Units</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {camps.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.name}</strong>
                        </td>
                        <td>{item.org}</td>
                        <td>{item.city}</td>
                        <td>{formatDate(item.date)}</td>
                        <td>{item.status === "Completed" ? formatNumber(item.crowd) : "–"}</td>
                        <td>{item.status === "Completed" ? formatNumber(item.units) : "–"}</td>
                        <td>
                          <span
                            className={
                              "hc-pill " + (item.status === "Completed" ? "" : "hc-pill--up")
                            }
                          >
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {camps.length === 0 && (
                      <tr>
                        <td colSpan="7" className="hc-empty">
                          No camps match your search.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "donors" && (
            <div className="hc-card">
              <div className="hc-filters">
                <input
                  placeholder="Search donor, city or blood group…"
                  value={qDonor}
                  onChange={(event) => setQDonor(event.target.value)}
                />
              </div>
              <div className="hc-table-wrap">
                <table className="hc-table">
                  <thead>
                    <tr>
                      <th>Donor</th>
                      <th>Blood group</th>
                      <th>City</th>
                      <th>Phone</th>
                      <th>Donations</th>
                      <th>Last donation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donors.map((item) => (
                      <tr key={item.id || item.email}>
                        <td>
                          <strong>{item.name}</strong>
                        </td>
                        <td>
                          <span className="hc-pill">{item.group}</span>
                        </td>
                        <td>{item.city}</td>
                        <td>{item.phone}</td>
                        <td>{item.donations}</td>
                        <td>{item.last ? formatDate(item.last) : "–"}</td>
                      </tr>
                    ))}
                    {donors.length === 0 && (
                      <tr>
                        <td colSpan="6" className="hc-empty">
                          No donors match your search.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "orgs" && (
            <div className="hc-card">
              <div className="hc-table-wrap">
                <table className="hc-table">
                  <thead>
                    <tr>
                      <th>Organisation</th>
                      <th>Type</th>
                      <th>Contact</th>
                      <th>City</th>
                      <th>Camps</th>
                      <th>Units collected</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orgs.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.org}</strong>
                        </td>
                        <td>{item.type}</td>
                        <td>{item.contact}</td>
                        <td>{item.city}</td>
                        <td>{item.campsCount}</td>
                        <td>{formatNumber(item.unitsCollected)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "requests" && (
            <div className="hc-reqs">
              {reqs.map((item) => (
                <div className="hc-camp hc-camp--wide" key={item.id}>
                  <div className="hc-camp__top">
                    <div>
                      <h3>{item.org}</h3>
                      <p>
                        {item.type} · {item.city} · Contact: {item.contact}
                      </p>
                    </div>
                    <span
                      className={
                        "hc-pill " +
                        (item.state === "pending"
                          ? "hc-pill--up"
                          : item.state === "approved"
                            ? ""
                            : "hc-pill--no")
                      }
                    >
                      {item.state === "pending"
                        ? "Pending"
                        : item.state === "approved"
                          ? "Approved"
                          : "Declined"}
                    </span>
                  </div>
                  <p className="hc-camp__date">
                    Preferred date: {item.date ? formatDate(item.date) : "TBD"} · Expected crowd:{" "}
                    {formatNumber(item.expected)}
                  </p>
                  {item.state === "pending" && (
                    <div className="hc-actions">
                      <button
                        className="btn btn--primary btn--sm"
                        onClick={() => decideRequest(item.id, "approved")}
                      >
                        Approve
                      </button>
                      <button
                        className="btn btn--ghost btn--sm"
                        onClick={() => decideRequest(item.id, "declined")}
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {reqs.length === 0 && <p className="hc-empty">No camp requests yet.</p>}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
