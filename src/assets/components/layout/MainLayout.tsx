import "./MainLayout.css";
import {
  Outlet,
  Link,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  BadgeCheck,
  BookOpen,
  UserCog,
  BarChart3,
  Settings,
  Plane,
  Receipt,
  FileText,
  Bell,
} from "lucide-react";

import {
  useEffect,
  useRef,
} from "react";

const ALERT_STORAGE_KEY =
  "travelos_alerts";

type AlertRecord = {
  id: string;
  customerName: string;
  task: string;
  alertDate: string;
  alertTime: string;
  status: "Pending" | "Completed" | "Snoozed";
  priority?: "Low" | "Medium" | "High" | "Urgent";
  lastTriggeredKey?: string;
};

function getAlerts(): AlertRecord[] {
  try {
    const saved =
      localStorage.getItem(
        ALERT_STORAGE_KEY
      );

    if (!saved) {
      return [];
    }

    const parsed: unknown =
      JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed as AlertRecord[];
  } catch (error) {
    console.error(
      "Global alarm: loading error:",
      error
    );

    return [];
  }
}

function playProfessionalAlarm() {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (
        window as typeof window & {
          webkitAudioContext?: typeof AudioContext;
        }
      ).webkitAudioContext;

    if (!AudioContextClass) {
      return;
    }

    const audioContext =
      new AudioContextClass();

    if (
      audioContext.state ===
      "suspended"
    ) {
      void audioContext.resume();
    }

    const start =
      audioContext.currentTime;

    /*
      Professional 10-second alert pattern:
      short chime → pause → chime → pause → chime
    */

    const notes = [
      {
        frequency: 880,
        start: 0,
        duration: 0.45,
      },
      {
        frequency: 660,
        start: 0.55,
        duration: 0.45,
      },
      {
        frequency: 880,
        start: 1.1,
        duration: 0.45,
      },
      {
        frequency: 660,
        start: 1.65,
        duration: 0.45,
      },
      {
        frequency: 880,
        start: 2.2,
        duration: 0.45,
      },
    ];

    notes.forEach((note) => {
      const oscillator =
        audioContext.createOscillator();

      const gain =
        audioContext.createGain();

      oscillator.type = "sine";

      oscillator.frequency.setValueAtTime(
        note.frequency,
        start + note.start
      );

      gain.gain.setValueAtTime(
        0.0001,
        start + note.start
      );

      gain.gain.exponentialRampToValueAtTime(
        0.18,
        start + note.start + 0.04
      );

      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        start +
          note.start +
          note.duration
      );

      oscillator.connect(gain);
      gain.connect(
        audioContext.destination
      );

      oscillator.start(
        start + note.start
      );

      oscillator.stop(
        start +
          note.start +
          note.duration
      );
    });

    window.setTimeout(() => {
      void audioContext.close();
    }, 6000);
  } catch (error) {
    console.error(
      "Global alarm sound error:",
      error
    );
  }
}

function showNotification(
  alertRecord: AlertRecord
) {
  try {
    if (
      !("Notification" in window)
    ) {
      return;
    }

    if (
      Notification.permission ===
      "granted"
    ) {
      new Notification(
        "🔔 TravelOS Reminder",
        {
          body:
            `${alertRecord.customerName} — ` +
            `${alertRecord.task}`,
          icon: "/favicon.ico",
        }
      );
    }
  } catch (error) {
    console.error(
      "Global notification error:",
      error
    );
  }
}

function triggerMobileVibration() {
  try {
    if (
      "vibrate" in navigator
    ) {
      navigator.vibrate([
        250,
        150,
        250,
        150,
        400,
        150,
        250,
      ]);
    }
  } catch (error) {
    console.error(
      "Vibration error:",
      error
    );
  }
}

function GlobalAlertMonitor() {
  const location =
    useLocation();

  const audioUnlockedRef =
    useRef(false);

  /*
    Unlock audio after the officer interacts
    with the software once.
  */

  useEffect(() => {
    const unlockAudio = () => {
      audioUnlockedRef.current =
        true;
    };

    window.addEventListener(
      "click",
      unlockAudio
    );

    window.addEventListener(
      "keydown",
      unlockAudio
    );

    return () => {
      window.removeEventListener(
        "click",
        unlockAudio
      );

      window.removeEventListener(
        "keydown",
        unlockAudio
      );
    };
  }, []);

  /*
    Request notification permission
    after officer interacts with software.
  */

  useEffect(() => {
    const requestPermission =
      async () => {
        try {
          if (
            !("Notification" in window)
          ) {
            return;
          }

          if (
            Notification.permission ===
            "default"
          ) {
            await Notification.requestPermission();
          }
        } catch (error) {
          console.error(
            "Notification permission error:",
            error
          );
        }
      };

    const timer =
      window.setTimeout(
        requestPermission,
        1500
      );

    return () =>
      window.clearTimeout(
        timer
      );
  }, []);

  /*
    Global alarm checker.

    This component stays mounted inside
    MainLayout, therefore changing from:

    Dashboard → Customers → Visa → Tickets

    does NOT stop the alarm.
  */

  useEffect(() => {
    const checkAlerts = () => {
      const alerts =
        getAlerts();

      const now =
        new Date();

      alerts.forEach(
        (alertRecord) => {
          if (
            alertRecord.status !==
            "Pending"
          ) {
            return;
          }

          const target =
            new Date(
              `${alertRecord.alertDate}T${alertRecord.alertTime}:00`
            );

          if (
            Number.isNaN(
              target.getTime()
            )
          ) {
            return;
          }

          const difference =
            now.getTime() -
            target.getTime();

          /*
            Trigger only during the first
            60 seconds after scheduled time.
          */

          if (
            difference < 0 ||
            difference >
              60 * 1000
          ) {
            return;
          }

          const triggerKey =
            `${alertRecord.id}-${alertRecord.alertDate}-${alertRecord.alertTime}`;

          if (
            alertRecord.lastTriggeredKey ===
            triggerKey
          ) {
            return;
          }

          if (
            audioUnlockedRef.current
          ) {
            playProfessionalAlarm();
          }

          triggerMobileVibration();

          showNotification(
            alertRecord
          );

          /*
            Save trigger state so the same
            alert doesn't keep ringing.
          */

          try {
            const latest =
              getAlerts();

            const updated =
              latest.map(
                (item) =>
                  item.id ===
                  alertRecord.id
                    ? {
                        ...item,
                        lastTriggeredKey:
                          triggerKey,
                      }
                    : item
              );

            localStorage.setItem(
              ALERT_STORAGE_KEY,
              JSON.stringify(
                updated
              )
            );

            /*
              Notify current Alerts page
              that alert data changed.
            */

            window.dispatchEvent(
              new Event(
                "travelos-alert-updated"
              )
            );
          } catch (error) {
            console.error(
              "Global alarm saving error:",
              error
            );
          }
        }
      );
    };

    checkAlerts();

    const interval =
      window.setInterval(
        checkAlerts,
        10000
      );

    return () =>
      window.clearInterval(
        interval
      );
  }, [location.pathname]);

  return null;
}

export default function MainLayout() {
  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>TravelOS</h2>

        <ul>
          <Link
            to="/"
            className="menu-link"
          >
            <li>
              <LayoutDashboard size={18} />
              Dashboard
            </li>
          </Link>

          <Link
            to="/customers"
            className="menu-link"
          >
            <li>
              <Users size={18} />
              Customers
            </li>
          </Link>

          <Link
            to="/passport"
            className="menu-link"
          >
            <li>
              <BookOpen size={18} />
              Passport
            </li>
          </Link>

          <Link
            to="/visa"
            className="menu-link"
          >
            <li>
              <BadgeCheck size={18} />
              Visa
            </li>
          </Link>

          <Link
            to="/tickets"
            className="menu-link"
          >
            <li>
              <Plane size={18} />
              Tickets
            </li>
          </Link>

          <Link
            to="/invoices"
            className="menu-link"
          >
            <li>
              <Receipt size={18} />
              Invoices
            </li>
          </Link>

          <Link
            to="/staff"
            className="menu-link"
          >
            <li>
              <UserCog size={18} />
              Staff
            </li>
          </Link>

          <Link
            to="/reports"
            className="menu-link"
          >
            <li>
              <BarChart3 size={18} />
              Reports
            </li>
          </Link>

          <Link
            to="/client-documents"
            className="menu-link"
          >
            <li>
              <FileText size={18} />
              Client Documents
            </li>
          </Link>

          <Link
            to="/alerts"
            className="menu-link"
          >
            <li>
              <Bell size={18} />
              Alerts
            </li>
          </Link>

          <Link
            to="/settings"
            className="menu-link"
          >
            <li>
              <Settings size={18} />
              Settings
            </li>
          </Link>
        </ul>
      </aside>

      <div className="main">
        <div className="topbar">
          <h2>TravelOS</h2>

          <strong>Waqar Ali</strong>
        </div>

        <div className="content">
          <GlobalAlertMonitor />

          <Outlet />
        </div>
      </div>
    </div>
  );
}