
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Users, Building2, BriefcaseBusiness,
  CheckSquare, Plus, Search, Pencil, Trash2, RefreshCw,
  TrendingUp, X, Menu
} from "lucide-react";
import { api } from "./services/api";
import "./App.css";

type Resource = "contacts" | "companies" | "deals" | "tasks";

const sections = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "contacts", label: "Contacts", icon: Users },
  { id: "companies", label: "Companies", icon: Building2 },
  { id: "deals", label: "Deals", icon: BriefcaseBusiness },
  { id: "tasks", label: "Tasks", icon: CheckSquare },
] as const;

const fields: Record<Resource, { name: string; label: string; type?: string }[]> = {
  companies: [
    { name: "name", label: "Company name" },
    { name: "industry", label: "Industry" },
    { name: "website", label: "Website" },
    { name: "phone", label: "Phone" },
    { name: "email", label: "Email", type: "email" },
  ],
  contacts: [
    { name: "first_name", label: "First name" },
    { name: "last_name", label: "Last name" },
    { name: "email", label: "Email", type: "email" },
    { name: "phone", label: "Phone" },
    { name: "position", label: "Position" },
    { name: "status", label: "Status" },
    { name: "company_id", label: "Company ID", type: "number" },
    { name: "notes", label: "Notes" },
  ],
  deals: [
    { name: "title", label: "Deal title" },
    { name: "value", label: "Value", type: "number" },
    { name: "stage", label: "Stage" },
    { name: "expected_close", label: "Expected close", type: "date" },
    { name: "company_id", label: "Company ID", type: "number" },
    { name: "contact_id", label: "Contact ID", type: "number" },
    { name: "notes", label: "Notes" },
  ],
  tasks: [
    { name: "title", label: "Task title" },
    { name: "description", label: "Description" },
    { name: "due_date", label: "Due date", type: "date" },
    { name: "status", label: "Status" },
    { name: "contact_id", label: "Contact ID", type: "number" },
    { name: "deal_id", label: "Deal ID", type: "number" },
  ],
};

const emptyStats = {
  contacts: 0, companies: 0, deals: 0, tasks: 0,
  pipeline_value: 0, open_deals: 0,
};

function App() {
  const [active, setActive] = useState<string>("dashboard");
  const [data, setData] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(emptyStats);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [mobileMenu, setMobileMenu] = useState(false);

  const isResource = (value: string): value is Resource =>
    ["contacts", "companies", "deals", "tasks"].includes(value);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      if (active === "dashboard") {
        const result = await api.dashboard();
        setStats({ ...emptyStats, ...result });
      } else if (isResource(active)) {
        const result = await api.list(active);
        setData(Array.isArray(result) ? result : []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [active]);

  function openCreate() {
    setEditing(null);
    setForm({});
    setModal(true);
  }

  function openEdit(item: any) {
    setEditing(item);
    setForm({ ...item });
    setModal(true);
  }

  async function saveItem(e: React.FormEvent) {
    e.preventDefault();
    if (!isResource(active)) return;

    const payload: Record<string, any> = {};
    for (const field of fields[active]) {
      const value = form[field.name];
      if (value !== undefined && value !== "") {
        payload[field.name] = field.type === "number" ? Number(value) : value;
      }
    }

    try {
      if (editing) {
        await api.update(active, editing.id, payload);
      } else {
        await api.create(active, payload);
      }
      setModal(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save record");
    }
  }

  async function deleteItem(id: number) {
    if (!isResource(active)) return;
    if (!window.confirm("Are you sure you want to delete this record?")) return;

    try {
      await api.remove(active, id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete record");
    }
  }

  const filtered = data.filter((item) =>
    Object.values(item).some((value) =>
      String(value ?? "").toLowerCase().includes(search.toLowerCase())
    )
  );

  const title = sections.find((s) => s.id === active)?.label ?? "Dashboard";

  function displayValue(value: any) {
    if (value === null || value === undefined || value === "") return "—";
    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">M</div>
          <div>
            <strong>MiniCRM</strong>
            <span>Business workspace</span>
          </div>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
            <X size={19} />
          </button>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav>
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.id}
                className={`nav-item ${active === section.id ? "active" : ""}`}
                onClick={() => {
                  setActive(section.id);
                  setSearch("");
                  setMobileMenu(false);
                  setError("");
                }}
              >
                <Icon size={19} />
                <span>{section.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-avatar">A</div>
          <div className="profile-info">
            <strong>Administrator</strong>
            <span>Workspace owner</span>
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <button className="mobile-overlay" onClick={() => setMobileMenu(false)} />
      )}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMenu(true)}>
            <Menu size={21} />
          </button>
          <div className="breadcrumb">Workspace <span>/</span> {title}</div>
          <div className="topbar-right">
            <span className="online-dot" />
            <span>System connected</span>
          </div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">MANAGE YOUR BUSINESS</p>
              <h1>{active === "dashboard" ? "Overview" : title}</h1>
              <p className="page-subtitle">
                {active === "dashboard"
                  ? "Your business activity at a glance."
                  : `Manage and organize your ${active}.`}
              </p>
            </div>

            {active !== "dashboard" && (
              <button className="primary-button" onClick={openCreate}>
                <Plus size={18} /> Add {active.slice(0, -1)}
              </button>
            )}
          </div>

          {error && (
            <div className="error-banner">
              <span>{error}</span>
              <button onClick={() => setError("")}><X size={16} /></button>
            </div>
          )}

          {active === "dashboard" ? (
            <>
              <div className="stats-grid">
                <StatCard icon={<Users />} label="Total contacts" value={stats.contacts} />
                <StatCard icon={<Building2 />} label="Companies" value={stats.companies} />
                <StatCard icon={<BriefcaseBusiness />} label="Total deals" value={stats.deals} />
                <StatCard icon={<CheckSquare />} label="Tasks" value={stats.tasks} />
              </div>

              <div className="dashboard-grid">
                <section className="panel pipeline-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Sales pipeline</h2>
                      <p>Total value of your opportunities</p>
                    </div>
                    <div className="panel-icon"><TrendingUp size={20} /></div>
                  </div>
                  <div className="pipeline-value">
                    {Number(stats.pipeline_value || 0).toLocaleString()} 
                    <span> DZD</span>
                  </div>
                  <div className="pipeline-footer">
                    <span>{stats.open_deals || 0} open opportunities</span>
                    <span className="trend-label">Pipeline overview</span>
                  </div>
                </section>

                <section className="panel quick-panel">
                  <h2>Quick actions</h2>
                  <p>Jump straight into your workspace.</p>
                  {[
                    { id: "contacts", label: "Manage contacts", icon: Users },
                    { id: "companies", label: "Manage companies", icon: Building2 },
                    { id: "deals", label: "Track deals", icon: BriefcaseBusiness },
                    { id: "tasks", label: "View tasks", icon: CheckSquare },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button className="quick-action" key={item.id} onClick={() => setActive(item.id)}>
                        <Icon size={18} />
                        <span>{item.label}</span>
                        <span className="quick-arrow">→</span>
                      </button>
                    );
                  })}
                </section>
              </div>
            </>
          ) : (
            <section className="panel table-panel">
              <div className="table-toolbar">
                <div>
                  <h2>All {active}</h2>
                  <p>{filtered.length} records found</p>
                </div>
                <div className="toolbar-actions">
                  <div className="search-box">
                    <Search size={17} />
                    <input
                      placeholder={`Search ${active}...`}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                  <button className="icon-button" onClick={loadData} title="Refresh">
                    <RefreshCw size={17} />
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="empty-state">Loading records...</div>
              ) : filtered.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon"><Search size={24} /></div>
                  <strong>No records found</strong>
                  <p>Add your first record or try another search.</p>
                  <button className="primary-button" onClick={openCreate}>
                    <Plus size={17} /> Add record
                  </button>
                </div>
              ) : (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        {Object.keys(filtered[0]).filter((key) => key !== "created_at").map((key) => (
                          <th key={key}>{key.replace(/_/g, " ")}</th>
                        ))}
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((item) => (
                        <tr key={item.id}>
                          {Object.keys(filtered[0]).filter((key) => key !== "created_at").map((key) => (
                            <td key={key}>
                              {key === "status" || key === "stage" ? (
                                <span className="status-pill">{displayValue(item[key])}</span>
                              ) : (
                                displayValue(item[key])
                              )}
                            </td>
                          ))}
                          <td>
                            <div className="row-actions">
                              <button className="action-edit" title="Edit" onClick={() => openEdit(item)}>
                                <Pencil size={16} />
                              </button>
                              <button className="action-delete" title="Delete" onClick={() => deleteItem(item.id)}>
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      {modal && isResource(active) && (
        <div className="modal-backdrop" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setModal(false);
        }}>
          <form className="modal" onSubmit={saveItem}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">{editing ? "UPDATE RECORD" : "NEW RECORD"}</p>
                <h2>{editing ? "Edit" : "Add"} {active.slice(0, -1)}</h2>
              </div>
              <button type="button" className="icon-button" onClick={() => setModal(false)}>
                <X size={19} />
              </button>
            </div>

            <div className="form-grid">
              {fields[active].map((field) => (
                <label className="form-field" key={field.name}>
                  <span>{field.label}</span>
                  <input
                    type={field.type || "text"}
                    value={form[field.name] ?? ""}
                    onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                    required={field.name === "name" || field.name === "title" || field.name === "first_name"}
                  />
                </label>
              ))}
            </div>

            <div className="modal-footer">
              <button type="button" className="secondary-button" onClick={() => setModal(false)}>
                Cancel
              </button>
              <button type="submit" className="primary-button">
                {editing ? "Save changes" : "Create record"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: any }) {
  return (
    <div className="panel stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <div className="stat-icon">{icon}</div>
      </div>
      <strong>{Number(value || 0).toLocaleString()}</strong>
      <span className="stat-caption">Updated from your workspace</span>
    </div>
  );
}

export default App;
