import "./AlertsReminders.css";
import { useEffect, useMemo, useState } from "react";

type Customer = {
  id: number;
  customerId?: string;
  fullName: string;
  email?: string;
  phone: string;
  country?: string;
  cnic?: string;
};

type AlertPriority = "Low" | "Medium" | "High" | "Urgent";

type AlertStatus = "Pending" | "Completed" | "Snoozed";

export type AlertRecord = {
  id: string;
  customerId?: number;
  customerCode?: string;
  customerName: string;
  customerPhone: string;
  customerCnic: string;
  task: string;
  relatedModule: string;
  alertDate: string;
  alertTime: string;
  day: string;
  priority: AlertPriority;
  assignedTo: string;
  notes: string;
  status: AlertStatus;
  createdAt: string;
  completedAt?: string;
  lastTriggeredKey?: string;
};

const CUSTOMER_STORAGE_KEY = "travelos_customers";
const ALERT_STORAGE_KEY = "travelos_alerts";

const ALERT_MODULES = [
  "Customer",
  "Ticket",
  "Visa",
  "Passport",
  "Invoice",
  "Documents",
  "Other",
];

const PRIORITIES: AlertPriority[] = [
  "Low",
  "Medium",
  "High",
  "Urgent",
];

function loadCustomers(): Customer[] {
  try {
    const saved = localStorage.getItem(CUSTOMER_STORAGE_KEY);

    if (!saved) {
      return [];
    }

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed as Customer[];
  } catch (error) {
    console.error("Alerts: customer loading error:", error);
    return [];
  }
}

function loadAlerts(): AlertRecord[] {
  try {
    const saved = localStorage.getItem(ALERT_STORAGE_KEY);

    if (!saved) {
      return [];
    }

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed as AlertRecord[];
  } catch (error) {
    console.error("Alerts: alert loading error:", error);
    return [];
  }
}

function getTodayDate(): string {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getDayName(dateValue: string): string {
  if (!dateValue) {
    return "";
  }

  const date = new Date(`${dateValue}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-US", {
    weekday: "long",
  });
}

function createId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random()}`;
}

export default function AlertsReminders() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [alerts, setAlerts] = useState<AlertRecord[]>([]);

  const [search, setSearch] = useState("");

  const [filterStatus, setFilterStatus] = useState<
    "All" | AlertStatus
  >("All");

  const [showForm, setShowForm] = useState(false);

  const [editingAlert, setEditingAlert] =
    useState<AlertRecord | null>(null);

  const [selectedCustomerId, setSelectedCustomerId] =
    useState("");

  const [task, setTask] = useState("");

  const [relatedModule, setRelatedModule] =
    useState("Other");

  const [alertDate, setAlertDate] =
    useState(getTodayDate());

  const [alertTime, setAlertTime] =
    useState("10:00");

  const [priority, setPriority] =
    useState<AlertPriority>("Medium");

  const [assignedTo, setAssignedTo] =
    useState("");

  const [notes, setNotes] = useState("");

  useEffect(() => {
    setCustomers(loadCustomers());
    setAlerts(loadAlerts());
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        ALERT_STORAGE_KEY,
        JSON.stringify(alerts)
      );
    } catch (error) {
      console.error("Alerts: saving error:", error);
    }
  }, [alerts]);

  const selectedCustomer = useMemo(() => {
    if (!selectedCustomerId) {
      return null;
    }

    return (
      customers.find(
        (customer) =>
          String(customer.id) === selectedCustomerId
      ) || null
    );
  }, [customers, selectedCustomerId]);

  const pendingAlerts = useMemo(
    () =>
      alerts.filter(
        (item) => item.status === "Pending"
      ),
    [alerts]
  );

  const completedAlerts = useMemo(
    () =>
      alerts.filter(
        (item) => item.status === "Completed"
      ),
    [alerts]
  );

  const todayAlerts = useMemo(
    () =>
      alerts.filter(
        (item) =>
          item.alertDate === getTodayDate() &&
          item.status === "Pending"
      ),
    [alerts]
  );

  const overdueAlerts = useMemo(
    () =>
      alerts.filter((item) => {
        if (item.status !== "Pending") {
          return false;
        }

        const target = new Date(
          `${item.alertDate}T${item.alertTime}:00`
        );

        return (
          !Number.isNaN(target.getTime()) &&
          target.getTime() < Date.now()
        );
      }),
    [alerts]
  );

  const filteredAlerts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return [...alerts]
      .filter((item) => {
        const statusMatch =
          filterStatus === "All" ||
          item.status === filterStatus;

        if (!statusMatch) {
          return false;
        }

        if (!keyword) {
          return true;
        }

        return (
          item.customerName
            .toLowerCase()
            .includes(keyword) ||
          item.task
            .toLowerCase()
            .includes(keyword) ||
          item.customerPhone
            .toLowerCase()
            .includes(keyword) ||
          String(item.customerCode || "")
            .toLowerCase()
            .includes(keyword)
        );
      })
      .sort((a, b) => {
        const aTime = new Date(
          `${a.alertDate}T${a.alertTime}:00`
        ).getTime();

        const bTime = new Date(
          `${b.alertDate}T${b.alertTime}:00`
        ).getTime();

        return aTime - bTime;
      });
  }, [alerts, filterStatus, search]);

  const resetForm = () => {
    setEditingAlert(null);
    setSelectedCustomerId("");
    setTask("");
    setRelatedModule("Other");
    setAlertDate(getTodayDate());
    setAlertTime("10:00");
    setPriority("Medium");
    setAssignedTo("");
    setNotes("");
  };

  const openAddAlert = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditAlert = (item: AlertRecord) => {
    setEditingAlert(item);

    setSelectedCustomerId(
      item.customerId
        ? String(item.customerId)
        : ""
    );

    setTask(item.task);
    setRelatedModule(item.relatedModule);
    setAlertDate(item.alertDate);
    setAlertTime(item.alertTime);
    setPriority(item.priority);
    setAssignedTo(item.assignedTo);
    setNotes(item.notes);

    setShowForm(true);
  };

  const saveAlert = () => {
    if (!task.trim()) {
      window.alert("Please enter the task.");
      return;
    }

    if (!alertDate) {
      window.alert("Please select alert date.");
      return;
    }

    if (!alertTime) {
      window.alert("Please select alert time.");
      return;
    }

    if (editingAlert) {
      setAlerts((current) =>
        current.map((item) => {
          if (item.id !== editingAlert.id) {
            return item;
          }

          return {
            ...item,

            customerId: selectedCustomer?.id,

            customerCode:
              selectedCustomer?.customerId,

            customerName:
              selectedCustomer?.fullName ||
              "General Task",

            customerPhone:
              selectedCustomer?.phone || "",

            customerCnic:
              selectedCustomer?.cnic || "",

            task: task.trim(),

            relatedModule,

            alertDate,

            alertTime,

            day: getDayName(alertDate),

            priority,

            assignedTo: assignedTo.trim(),

            notes: notes.trim(),

            lastTriggeredKey: undefined,
          };
        })
      );
    } else {
      const newAlert: AlertRecord = {
        id: createId(),

        customerId: selectedCustomer?.id,

        customerCode:
          selectedCustomer?.customerId,

        customerName:
          selectedCustomer?.fullName ||
          "General Office Task",

        customerPhone:
          selectedCustomer?.phone || "",

        customerCnic:
          selectedCustomer?.cnic || "",

        task: task.trim(),

        relatedModule,

        alertDate,

        alertTime,

        day: getDayName(alertDate),

        priority,

        assignedTo: assignedTo.trim(),

        notes: notes.trim(),

        status: "Pending",

        createdAt: new Date().toISOString(),
      };

      setAlerts((current) => [
        newAlert,
        ...current,
      ]);
    }

    setShowForm(false);
    resetForm();
  };

  const markCompleted = (alertId: string) => {
    setAlerts((current) =>
      current.map((item) =>
        item.id === alertId
          ? {
              ...item,
              status: "Completed",
              completedAt:
                new Date().toISOString(),
            }
          : item
      )
    );
  };

  const deleteAlert = (alertId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this alert?"
    );

    if (!confirmed) {
      return;
    }

    setAlerts((current) =>
      current.filter(
        (item) => item.id !== alertId
      )
    );
  };

  return (
    <div className="alerts-page">
      <div className="alerts-header">
        <div>
          <span className="alerts-eyebrow">
            TASK & REMINDER MANAGEMENT
          </span>

          <h1>🔔 Alerts & Reminders</h1>

          <p>
            Never forget a customer task,
            ticket, visa or office assignment.
          </p>
        </div>

        <div className="alerts-header-actions">
          <button
            type="button"
            className="alerts-add-button"
            onClick={openAddAlert}
          >
            + Add Alert
          </button>
        </div>
      </div>

      <div className="alerts-stats">
        <div className="alert-stat">
          <span>🔔</span>
          <strong>{pendingAlerts.length}</strong>
          <small>Pending Alerts</small>
        </div>

        <div className="alert-stat today">
          <span>📅</span>
          <strong>{todayAlerts.length}</strong>
          <small>Today's Alerts</small>
        </div>

        <div className="alert-stat overdue">
          <span>⚠️</span>
          <strong>{overdueAlerts.length}</strong>
          <small>Overdue</small>
        </div>

        <div className="alert-stat completed">
          <span>✅</span>
          <strong>{completedAlerts.length}</strong>
          <small>Completed</small>
        </div>
      </div>

      <div className="alerts-toolbar">
        <input
          type="text"
          placeholder="🔍 Search client, task, phone or Customer ID..."
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
        />

        <select
          value={filterStatus}
          onChange={(event) =>
            setFilterStatus(
              event.target.value as
                | "All"
                | AlertStatus
            )
          }
        >
          <option value="All">All Alerts</option>
          <option value="Pending">Pending</option>
          <option value="Completed">
            Completed
          </option>
          <option value="Snoozed">Snoozed</option>
        </select>
      </div>

      <div className="alerts-list">
        {filteredAlerts.length === 0 && (
          <div className="alerts-empty">
            <span>🔔</span>

            <h3>No alerts found</h3>

            <p>
              Add a reminder for a customer
              or office task.
            </p>

            <button
              type="button"
              onClick={openAddAlert}
            >
              + Create First Alert
            </button>
          </div>
        )}

        {filteredAlerts.map((item) => {
          const target = new Date(
            `${item.alertDate}T${item.alertTime}:00`
          );

          const isOverdue =
            item.status === "Pending" &&
            !Number.isNaN(target.getTime()) &&
            target.getTime() < Date.now();

          return (
            <div
              key={item.id}
              className={`alert-card priority-${item.priority.toLowerCase()}`}
            >
              <div className="alert-card-left">
                <div className="alert-priority-icon">
                  {item.priority === "Urgent" && "🚨"}
                  {item.priority === "High" && "🔴"}
                  {item.priority === "Medium" && "🟠"}
                  {item.priority === "Low" && "🟢"}
                </div>

                <div className="alert-card-content">
                  <div className="alert-card-top">
                    <span
                      className={`alert-priority-badge ${item.priority.toLowerCase()}`}
                    >
                      {item.priority}
                    </span>

                    <span className="alert-module-badge">
                      {item.relatedModule}
                    </span>

                    {isOverdue && (
                      <span className="alert-overdue-badge">
                        OVERDUE
                      </span>
                    )}
                  </div>

                  <h3>{item.task}</h3>

                  <div className="alert-customer-info">
                    <strong>
                      👤 {item.customerName}
                    </strong>

                    {item.customerCode && (
                      <span>
                        {item.customerCode}
                      </span>
                    )}

                    {item.customerPhone && (
                      <span>
                        📞 {item.customerPhone}
                      </span>
                    )}
                  </div>

                  <div className="alert-meta">
                    <span>
                      📅 {item.alertDate}
                    </span>

                    <span>
                      🕐 {item.alertTime}
                    </span>

                    <span>{item.day}</span>

                    {item.assignedTo && (
                      <span>
                        👨‍💼 {item.assignedTo}
                      </span>
                    )}
                  </div>

                  {item.notes && (
                    <p className="alert-notes">
                      {item.notes}
                    </p>
                  )}
                </div>
              </div>

              <div className="alert-card-actions">
                {item.status === "Pending" && (
                  <button
                    type="button"
                    className="alert-complete-button"
                    onClick={() =>
                      markCompleted(item.id)
                    }
                  >
                    ✓ Complete
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    openEditAlert(item)
                  }
                >
                  ✏️ Edit
                </button>

                <button
                  type="button"
                  className="alert-delete-button"
                  onClick={() =>
                    deleteAlert(item.id)
                  }
                >
                  🗑 Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {showForm && (
        <div
          className="alerts-modal-overlay"
          onClick={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setShowForm(false);
            }
          }}
        >
          <div className="alerts-modal">
            <div className="alerts-modal-header">
              <div>
                <span>
                  {editingAlert
                    ? "EDIT ALERT"
                    : "NEW ALERT"}
                </span>

                <h2>
                  {editingAlert
                    ? "Edit Reminder"
                    : "Create Alert"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowForm(false)
                }
              >
                ×
              </button>
            </div>

            <div className="alerts-modal-body">
              <div className="alerts-form-grid">
                <div className="alerts-form-field full">
                  <label>Customer</label>

                  <select
                    value={selectedCustomerId}
                    onChange={(event) =>
                      setSelectedCustomerId(
                        event.target.value
                      )
                    }
                  >
                    <option value="">
                      General Office Task
                    </option>

                    {customers.map((customer) => (
                      <option
                        key={customer.id}
                        value={customer.id}
                      >
                        {customer.fullName} —{" "}
                        {customer.customerId ||
                          `CUS-${String(
                            customer.id
                          ).padStart(4, "0")}`}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedCustomer && (
                  <div className="alert-selected-customer full">
                    <strong>
                      {selectedCustomer.fullName}
                    </strong>

                    <span>
                      Customer ID:{" "}
                      {selectedCustomer.customerId ||
                        "-"}
                    </span>

                    <span>
                      CNIC:{" "}
                      {selectedCustomer.cnic ||
                        "-"}
                    </span>

                    <span>
                      Phone:{" "}
                      {selectedCustomer.phone ||
                        "-"}
                    </span>
                  </div>
                )}

                <div className="alerts-form-field full">
                  <label>Task / Work *</label>

                  <input
                    type="text"
                    value={task}
                    placeholder="Example: Complete pending visa documents"
                    onChange={(event) =>
                      setTask(event.target.value)
                    }
                  />
                </div>

                <div className="alerts-form-field">
                  <label>Related Module</label>

                  <select
                    value={relatedModule}
                    onChange={(event) =>
                      setRelatedModule(
                        event.target.value
                      )
                    }
                  >
                    {ALERT_MODULES.map(
                      (module) => (
                        <option
                          key={module}
                          value={module}
                        >
                          {module}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div className="alerts-form-field">
                  <label>Priority</label>

                  <select
                    value={priority}
                    onChange={(event) =>
                      setPriority(
                        event.target.value as AlertPriority
                      )
                    }
                  >
                    {PRIORITIES.map((item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="alerts-form-field">
                  <label>Alert Date *</label>

                  <input
                    type="date"
                    value={alertDate}
                    onChange={(event) =>
                      setAlertDate(
                        event.target.value
                      )
                    }
                  />
                </div>

                <div className="alerts-form-field">
                  <label>Alert Time *</label>

                  <input
                    type="time"
                    value={alertTime}
                    onChange={(event) =>
                      setAlertTime(
                        event.target.value
                      )
                    }
                  />
                </div>

                <div className="alerts-form-field">
                  <label>Day</label>

                  <input
                    type="text"
                    value={getDayName(alertDate)}
                    readOnly
                  />
                </div>

                <div className="alerts-form-field">
                  <label>Assigned To</label>

                  <input
                    type="text"
                    value={assignedTo}
                    placeholder="Officer / Staff Name"
                    onChange={(event) =>
                      setAssignedTo(
                        event.target.value
                      )
                    }
                  />
                </div>

                <div className="alerts-form-field full">
                  <label>Notes</label>

                  <textarea
                    value={notes}
                    placeholder="Additional instructions..."
                    onChange={(event) =>
                      setNotes(
                        event.target.value
                      )
                    }
                  />
                </div>
              </div>
            </div>

            <div className="alerts-modal-footer">
              <button
                type="button"
                onClick={() =>
                  setShowForm(false)
                }
              >
                Cancel
              </button>

              <button
                type="button"
                className="save-alert-button"
                onClick={saveAlert}
              >
                {editingAlert
                  ? "Save Changes"
                  : "Create Alert"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}