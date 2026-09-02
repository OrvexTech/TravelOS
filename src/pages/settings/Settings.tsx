import { useEffect, useState } from "react";
import {
  Building2,
  User,
  FileText,
  Bell,
  Database,
  Palette,
  Shield,
  Info,
  Save,
  RotateCcw,
} from "lucide-react";
import "./Settings.css";

type SettingsTab =
  | "company"
  | "account"
  | "invoice"
  | "notifications"
  | "backup"
  | "appearance"
  | "security"
  | "about";

interface SettingsData {
  companyName: string;
  officeAddress: string;
  phone1: string;
  phone2: string;
  email: string;
  website: string;
  licenseNo: string;
  iataCode: string;
  ntn: string;

  userName: string;
  userEmail: string;
  userRole: string;

  invoicePrefix: string;
  invoiceStartingNumber: string;
  defaultDueDays: string;
  refundNote: string;

  emailNotifications: boolean;
  browserNotifications: boolean;
  expiryAlerts: boolean;
  taskAlerts: boolean;
  soundAlerts: boolean;

  theme: "light" | "dark" | "system";

  autoBackup: boolean;
}

const STORAGE_KEY = "travelos_settings";

const defaultSettings: SettingsData = {
  companyName: "Amyra Travel & Tours",
  officeAddress:
    "Office # 04, 1st Floor, Plot # 176-C, Al-Muzza Commercial Lane 39, Behind DHA Phase VIII, Karachi, Pakistan",
  phone1: "+92 21 35707876",
  phone2: "+92 21 35704876",
  email: "",
  website: "",
  licenseNo: "5020",
  iataCode: "27347600",
  ntn: "6506666-8",

  userName: "Waqar Ali",
  userEmail: "",
  userRole: "Administrator",

  invoicePrefix: "INV-",
  invoiceStartingNumber: "1",
  defaultDueDays: "7",
  refundNote:
    "Refunds will be processed within 45–90 days depending on the airline or relevant service provider.",

  emailNotifications: true,
  browserNotifications: true,
  expiryAlerts: true,
  taskAlerts: true,
  soundAlerts: true,

  theme: "light",

  autoBackup: false,
};

export default function Settings() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("company");
  const [settings, setSettings] =
    useState<SettingsData>(defaultSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem(STORAGE_KEY);

      if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings);

        setSettings({
          ...defaultSettings,
          ...parsedSettings,
        });
      }
    } catch (error) {
      console.error("Unable to load TravelOS settings:", error);
    }
  }, []);

  const updateSetting = <K extends keyof SettingsData>(
    key: K,
    value: SettingsData[K]
  ) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));

    setSaved(false);
  };

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));

      setSaved(true);

      window.setTimeout(() => {
        setSaved(false);
      }, 3000);
    } catch (error) {
      console.error("Unable to save TravelOS settings:", error);
      alert("Unable to save settings.");
    }
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset all settings to default?"
    );

    if (!confirmed) return;

    setSettings(defaultSettings);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(defaultSettings)
    );

    setSaved(true);

    window.setTimeout(() => {
      setSaved(false);
    }, 3000);
  };

  const tabs: {
    id: SettingsTab;
    label: string;
    description: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "company",
      label: "Company Profile",
      description: "Agency information",
      icon: <Building2 size={18} />,
    },
    {
      id: "account",
      label: "Account",
      description: "Your profile",
      icon: <User size={18} />,
    },
    {
      id: "invoice",
      label: "Invoice Settings",
      description: "Invoice preferences",
      icon: <FileText size={18} />,
    },
    {
      id: "notifications",
      label: "Notifications",
      description: "Alerts & reminders",
      icon: <Bell size={18} />,
    },
    {
      id: "backup",
      label: "Backup & Data",
      description: "Data management",
      icon: <Database size={18} />,
    },
    {
      id: "appearance",
      label: "Appearance",
      description: "Theme preferences",
      icon: <Palette size={18} />,
    },
    {
      id: "security",
      label: "Security",
      description: "Security options",
      icon: <Shield size={18} />,
    },
    {
      id: "about",
      label: "About TravelOS",
      description: "System information",
      icon: <Info size={18} />,
    },
  ];

  const renderCompanySettings = () => (
    <section className="settings-section">
      <div className="section-heading">
        <div>
          <h2>Company Profile</h2>
          <p>
            Manage your travel agency information used throughout
            TravelOS.
          </p>
        </div>
      </div>

      <div className="settings-card">
        <div className="card-title">
          <Building2 size={20} />
          <div>
            <h3>Agency Information</h3>
            <p>Basic company and office details.</p>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-group full-width">
            <label>Company / Agency Name</label>
            <input
              type="text"
              value={settings.companyName}
              onChange={(e) =>
                updateSetting("companyName", e.target.value)
              }
              placeholder="Enter company name"
            />
          </div>

          <div className="form-group full-width">
            <label>Office Address</label>
            <textarea
              value={settings.officeAddress}
              onChange={(e) =>
                updateSetting("officeAddress", e.target.value)
              }
              rows={3}
              placeholder="Enter office address"
            />
          </div>

          <div className="form-group">
            <label>Primary Phone</label>
            <input
              type="text"
              value={settings.phone1}
              onChange={(e) =>
                updateSetting("phone1", e.target.value)
              }
              placeholder="+92..."
            />
          </div>

          <div className="form-group">
            <label>Secondary Phone</label>
            <input
              type="text"
              value={settings.phone2}
              onChange={(e) =>
                updateSetting("phone2", e.target.value)
              }
              placeholder="+92..."
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) =>
                updateSetting("email", e.target.value)
              }
              placeholder="company@example.com"
            />
          </div>

          <div className="form-group">
            <label>Website</label>
            <input
              type="text"
              value={settings.website}
              onChange={(e) =>
                updateSetting("website", e.target.value)
              }
              placeholder="www.example.com"
            />
          </div>
        </div>
      </div>

      <div className="settings-card">
        <div className="card-title">
          <FileText size={20} />
          <div>
            <h3>Business Registration</h3>
            <p>Official agency identification details.</p>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label>License No.</label>
            <input
              type="text"
              value={settings.licenseNo}
              onChange={(e) =>
                updateSetting("licenseNo", e.target.value)
              }
            />
          </div>

          <div className="form-group">
            <label>IATA Code</label>
            <input
              type="text"
              value={settings.iataCode}
              onChange={(e) =>
                updateSetting("iataCode", e.target.value)
              }
            />
          </div>

          <div className="form-group">
            <label>NTN</label>
            <input
              type="text"
              value={settings.ntn}
              onChange={(e) =>
                updateSetting("ntn", e.target.value)
              }
            />
          </div>
        </div>
      </div>
    </section>
  );

  const renderAccountSettings = () => (
    <section className="settings-section">
      <div className="section-heading">
        <div>
          <h2>Account</h2>
          <p>
            Manage your TravelOS profile and account information.
          </p>
        </div>
      </div>

      <div className="settings-card">
        <div className="card-title">
          <User size={20} />
          <div>
            <h3>Profile Information</h3>
            <p>Your account details.</p>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={settings.userName}
              onChange={(e) =>
                updateSetting("userName", e.target.value)
              }
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={settings.userEmail}
              onChange={(e) =>
                updateSetting("userEmail", e.target.value)
              }
              placeholder="your@email.com"
            />
          </div>

          <div className="form-group">
            <label>Role</label>
            <input
              type="text"
              value={settings.userRole}
              disabled
            />
          </div>
        </div>
      </div>

      <div className="info-box">
        <Shield size={20} />
        <div>
          <strong>Administrator Account</strong>
          <p>
            Your current account has administrator-level access to
            TravelOS.
          </p>
        </div>
      </div>
    </section>
  );

  const renderInvoiceSettings = () => (
    <section className="settings-section">
      <div className="section-heading">
        <div>
          <h2>Invoice Settings</h2>
          <p>
            Configure invoice numbering, payment and refund
            preferences.
          </p>
        </div>
      </div>

      <div className="settings-card">
        <div className="card-title">
          <FileText size={20} />
          <div>
            <h3>Invoice Configuration</h3>
            <p>Default invoice preferences.</p>
          </div>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label>Invoice Prefix</label>
            <input
              type="text"
              value={settings.invoicePrefix}
              onChange={(e) =>
                updateSetting("invoicePrefix", e.target.value)
              }
              placeholder="INV-"
            />
          </div>

          <div className="form-group">
            <label>Starting Number</label>
            <input
              type="number"
              min="1"
              value={settings.invoiceStartingNumber}
              onChange={(e) =>
                updateSetting(
                  "invoiceStartingNumber",
                  e.target.value
                )
              }
            />
          </div>

          <div className="form-group">
            <label>Default Due Days</label>
            <input
              type="number"
              min="0"
              value={settings.defaultDueDays}
              onChange={(e) =>
                updateSetting("defaultDueDays", e.target.value)
              }
            />
          </div>

          <div className="form-group full-width">
            <label>Refund Note</label>
            <textarea
              value={settings.refundNote}
              onChange={(e) =>
                updateSetting("refundNote", e.target.value)
              }
              rows={4}
            />
          </div>
        </div>
      </div>

      <div className="info-box">
        <FileText size={20} />
        <div>
          <strong>Invoice Information</strong>
          <p>
            These settings are saved locally and can be used by the
            TravelOS invoice module for default values.
          </p>
        </div>
      </div>
    </section>
  );

  const renderNotificationSettings = () => (
    <section className="settings-section">
      <div className="section-heading">
        <div>
          <h2>Notifications</h2>
          <p>
            Control alerts, reminders and notification preferences.
          </p>
        </div>
      </div>

      <div className="settings-card">
        <div className="card-title">
          <Bell size={20} />
          <div>
            <h3>Notification Preferences</h3>
            <p>Choose which notifications you want to receive.</p>
          </div>
        </div>

        <div className="toggle-list">
          <label className="toggle-row">
            <div>
              <strong>Email Notifications</strong>
              <span>Receive important notifications by email.</span>
            </div>

            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={(e) =>
                updateSetting(
                  "emailNotifications",
                  e.target.checked
                )
              }
            />
          </label>

          <label className="toggle-row">
            <div>
              <strong>Browser Notifications</strong>
              <span>
                Show notifications when an important alert is
                triggered.
              </span>
            </div>

            <input
              type="checkbox"
              checked={settings.browserNotifications}
              onChange={(e) =>
                updateSetting(
                  "browserNotifications",
                  e.target.checked
                )
              }
            />
          </label>

          <label className="toggle-row">
            <div>
              <strong>Expiry Alerts</strong>
              <span>
                Notify you about upcoming passport, visa and
                document expiries.
              </span>
            </div>

            <input
              type="checkbox"
              checked={settings.expiryAlerts}
              onChange={(e) =>
                updateSetting("expiryAlerts", e.target.checked)
              }
            />
          </label>

          <label className="toggle-row">
            <div>
              <strong>Task & Reminder Alerts</strong>
              <span>
                Notify you when scheduled tasks and reminders are
                due.
              </span>
            </div>

            <input
              type="checkbox"
              checked={settings.taskAlerts}
              onChange={(e) =>
                updateSetting("taskAlerts", e.target.checked)
              }
            />
          </label>

          <label className="toggle-row">
            <div>
              <strong>Sound Alerts</strong>
              <span>
                Play an alarm sound when a scheduled alert is
                triggered.
              </span>
            </div>

            <input
              type="checkbox"
              checked={settings.soundAlerts}
              onChange={(e) =>
                updateSetting("soundAlerts", e.target.checked)
              }
            />
          </label>
        </div>
      </div>
    </section>
  );

  const renderBackupSettings = () => (
    <section className="settings-section">
      <div className="section-heading">
        <div>
          <h2>Backup & Data</h2>
          <p>
            Manage your TravelOS local data and backup preferences.
          </p>
        </div>
      </div>

      <div className="settings-card">
        <div className="card-title">
          <Database size={20} />
          <div>
            <h3>Data Management</h3>
            <p>Configure local backup preferences.</p>
          </div>
        </div>

        <div className="toggle-list">
          <label className="toggle-row">
            <div>
              <strong>Automatic Backup</strong>
              <span>
                Keep automatic backup enabled when supported by the
                application.
              </span>
            </div>

            <input
              type="checkbox"
              checked={settings.autoBackup}
              onChange={(e) =>
                updateSetting("autoBackup", e.target.checked)
              }
            />
          </label>
        </div>
      </div>

      <div className="data-warning">
        <Database size={22} />
        <div>
          <strong>Local Data</strong>
          <p>
            Your current TravelOS settings are stored in this
            browser's local storage. Clearing browser data may remove
            locally stored settings.
          </p>
        </div>
      </div>
    </section>
  );

  const renderAppearanceSettings = () => (
    <section className="settings-section">
      <div className="section-heading">
        <div>
          <h2>Appearance</h2>
          <p>
            Customize how the TravelOS interface should look.
          </p>
        </div>
      </div>

      <div className="settings-card">
        <div className="card-title">
          <Palette size={20} />
          <div>
            <h3>Theme</h3>
            <p>Select your preferred interface theme.</p>
          </div>
        </div>

        <div className="theme-options">
          {[
            {
              value: "light" as const,
              title: "Light",
              description: "Clean and bright interface",
            },
            {
              value: "dark" as const,
              title: "Dark",
              description: "Dark interface for low-light use",
            },
            {
              value: "system" as const,
              title: "System",
              description: "Follow your device preference",
            },
          ].map((theme) => (
            <button
              key={theme.value}
              type="button"
              className={`theme-option ${
                settings.theme === theme.value ? "active" : ""
              }`}
              onClick={() =>
                updateSetting("theme", theme.value)
              }
            >
              <div className="theme-radio">
                {settings.theme === theme.value && <span />}
              </div>

              <div>
                <strong>{theme.title}</strong>
                <small>{theme.description}</small>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );

  const renderSecuritySettings = () => (
    <section className="settings-section">
      <div className="section-heading">
        <div>
          <h2>Security</h2>
          <p>
            Review security-related options for your TravelOS
            environment.
          </p>
        </div>
      </div>

      <div className="settings-card">
        <div className="card-title">
          <Shield size={20} />
          <div>
            <h3>Security Status</h3>
            <p>Current application security information.</p>
          </div>
        </div>

        <div className="security-status-list">
          <div className="security-status-item">
            <div>
              <strong>Local Storage</strong>
              <span>
                Settings are stored locally in this browser.
              </span>
            </div>
            <span className="status-badge active">Active</span>
          </div>

          <div className="security-status-item">
            <div>
              <strong>Administrator Access</strong>
              <span>
                Your current profile is configured as administrator.
              </span>
            </div>
            <span className="status-badge active">Active</span>
          </div>

          <div className="security-status-item">
            <div>
              <strong>Supabase Connection</strong>
              <span>
                Settings module does not modify Supabase data.
              </span>
            </div>
            <span className="status-badge neutral">Not Used</span>
          </div>
        </div>
      </div>

      <div className="info-box">
        <Shield size={20} />
        <div>
          <strong>Security Recommendation</strong>
          <p>
            Keep your administrator account protected and avoid
            sharing access with unauthorized users.
          </p>
        </div>
      </div>
    </section>
  );

  const renderAboutSettings = () => (
    <section className="settings-section">
      <div className="section-heading">
        <div>
          <h2>About TravelOS</h2>
          <p>
            Information about your TravelOS travel management
            system.
          </p>
        </div>
      </div>

      <div className="about-card">
        <div className="travelos-logo">
          <PlaneIcon />
        </div>

        <h2>TravelOS</h2>
        <p className="about-version">Travel Agency Management System</p>

        <div className="about-details">
          <div>
            <span>Version</span>
            <strong>1.0.0</strong>
          </div>

          <div>
            <span>Platform</span>
            <strong>Web Application</strong>
          </div>

          <div>
            <span>Environment</span>
            <strong>Local / Frontend</strong>
          </div>
        </div>

        <div className="about-description">
          TravelOS is designed to manage customers, passports,
          visas, tickets, invoices, documents, alerts and reports
          from one professional travel-agency dashboard.
        </div>
      </div>
    </section>
  );

  const renderActiveContent = () => {
    switch (activeTab) {
      case "company":
        return renderCompanySettings();

      case "account":
        return renderAccountSettings();

      case "invoice":
        return renderInvoiceSettings();

      case "notifications":
        return renderNotificationSettings();

      case "backup":
        return renderBackupSettings();

      case "appearance":
        return renderAppearanceSettings();

      case "security":
        return renderSecuritySettings();

      case "about":
        return renderAboutSettings();

      default:
        return renderCompanySettings();
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <div className="settings-breadcrumb">
            TravelOS <span>/</span> Settings
          </div>

          <h1>Settings</h1>

          <p>
            Manage your company, account, invoice, notification and
            application preferences.
          </p>
        </div>

        <div className="settings-header-actions">
          <button
            type="button"
            className="reset-button"
            onClick={handleReset}
          >
            <RotateCcw size={17} />
            Reset
          </button>

          <button
            type="button"
            className="save-button"
            onClick={handleSave}
          >
            <Save size={17} />
            Save Changes
          </button>
        </div>
      </div>

      {saved && (
        <div className="save-message">
          <span>✓</span>
          Settings saved successfully.
        </div>
      )}

      <div className="settings-layout">
        <aside className="settings-sidebar">
          <div className="settings-sidebar-title">
            <span>SETTINGS</span>
          </div>

          <nav>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`settings-nav-item ${
                  activeTab === tab.id ? "active" : ""
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="settings-nav-icon">
                  {tab.icon}
                </span>

                <span className="settings-nav-content">
                  <strong>{tab.label}</strong>
                  <small>{tab.description}</small>
                </span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="settings-content">
          {renderActiveContent()}
        </main>
      </div>
    </div>
  );
}

function PlaneIcon() {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M21 16V14L13 9V3.5C13 2.67 12.33 2 11.5 2C10.67 2 10 2.67 10 3.5V9L2 14V16L10 13.5V19L7.5 20.5V22L11.5 21L15.5 22V20.5L13 19V13.5L21 16Z"
        fill="currentColor"
      />
    </svg>
  );
}