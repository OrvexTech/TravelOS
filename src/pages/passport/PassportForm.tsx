import "./PassportForm.css";

type Props = {
  onClose: () => void;
};

export default function PassportForm({
  onClose,
}: Props) {
  return (
    <div className="form-overlay">

      <div className="form-modal">

        <div className="form-header">

          <h2>🛂 New Passport</h2>

          <button
            className="close-btn"
            onClick={onClose}
          >
            ×
          </button>

        </div>

        <div className="form-body">

          <input
            type="text"
            placeholder="Applicant Name"
          />

          <input
            type="text"
            placeholder="Passport Number"
          />

          <input
            type="text"
            placeholder="Country"
          />

          <label className="form-label">
            Issue Date
          </label>

          <input
            type="date"
          />

          <label className="form-label">
            Expiry Date
          </label>

          <input
            type="date"
          />

          <label className="form-label">
            Passport Status
          </label>

          <select className="form-select">

            <option>Valid</option>

            <option>Expired</option>

            <option>Renewal</option>

            <option>Lost</option>

            <option>Damaged</option>

          </select>

          <label className="form-label">
            Officer
          </label>

          <select className="form-select">

            <option>Waqar Ali</option>

          </select>

          <div className="form-footer">

            <button
              className="cancel-btn"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              className="save-btn"
            >
              Save Passport
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}