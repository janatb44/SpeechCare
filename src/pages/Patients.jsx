import {
  Phone,
  Plus,
  Search,
  Trash2,
  UserRound,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import Layout from "../components/Layout";

import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  PageHeader,
  StatusDot,
} from "../components/ui";

import {
  createPatient,
  deletePatient,
  getPatients,
} from "../api/patientApi";

const EMPTY_FORM = {
  fullName: "",
  dateOfBirth: "",
  caregiverName: "",
  phone: "",
  therapyConcern: "",
};

function Patients() {
  const navigate = useNavigate();

  const [patients, setPatients] =
    useState([]);

  const [searchTerm, setSearchTerm] =
    useState("");

  const [showForm, setShowForm] =
    useState(false);

  const [error, setError] =
    useState("");

  const [formData, setFormData] =
    useState(EMPTY_FORM);

  const [isLoading, setIsLoading] =
    useState(true);

  const [loadError, setLoadError] =
    useState("");

  async function loadPatients() {
    try {
      setIsLoading(true);
      setLoadError("");

      const result =
        await getPatients();

      setPatients(
        Array.isArray(result.patients)
          ? result.patients
          : []
      );
    } catch (loadPatientsError) {
      setLoadError(
        loadPatientsError.message ||
          "Could not load patients."
      );
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadPatients();
  }, []);

  const filteredPatients =
    useMemo(() => {
      const search =
        searchTerm
          .trim()
          .toLowerCase();

      if (!search) {
        return patients;
      }

      return patients.filter(
        (patient) =>
          patient.fullName
            ?.toLowerCase()
            .includes(search) ||
          patient.caregiverName
            ?.toLowerCase()
            .includes(search) ||
          patient.phone
            ?.toLowerCase()
            .includes(search) ||
          patient.therapyConcern
            ?.toLowerCase()
            .includes(search)
      );
    }, [
      patients,
      searchTerm,
    ]);

  function handleChange(event) {
    const { name, value } =
      event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  }

  function resetForm() {
    setFormData(EMPTY_FORM);
    setError("");
  }

  function openForm() {
    resetForm();
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    resetForm();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!formData.fullName.trim()) {
      setError(
        "Please enter the patient name."
      );
      return;
    }

    if (!formData.phone.trim()) {
      setError(
        "Please enter a phone number."
      );
      return;
    }

    try {
      setError("");

      await createPatient({
        fullName:
          formData.fullName.trim(),

        dateOfBirth:
          formData.dateOfBirth || null,

        caregiverName:
          formData.caregiverName.trim(),

        phone:
          formData.phone.trim(),

        therapyConcern:
          formData.therapyConcern.trim(),

        status: "Active",
      });

      closeForm();
      await loadPatients();
    } catch (createError) {
      setError(
        createError.message ||
          "Could not create the patient."
      );
    }
  }

  async function removePatient(patientId) {
    const confirmed =
      window.confirm(
        "Delete this patient record?"
      );

    if (!confirmed) {
      return;
    }

    try {
      await deletePatient(
        patientId
      );

      await loadPatients();
    } catch (deleteError) {
      window.alert(
        deleteError.message ||
          "Could not delete the patient."
      );
    }
  }

  function getInitials(name) {
    if (!name) {
      return "PT";
    }

    return name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  return (
    <Layout>
      <div className="patients-page">
        <PageHeader
          eyebrow="Patient management"
          title="Patients"
          description="Manage patient records, contact details, and therapy concerns from one secure workspace."
          actions={
            <Button
              variant="primary"
              icon={<Plus size={17} />}
              onClick={openForm}
            >
              Add Patient
            </Button>
          }
        />

        <Card
          variant="glass"
          padding="small"
          className="patients-toolbar"
        >
          <Input
            type="search"
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(
                event.target.value
              )
            }
            placeholder="Search patients, caregivers, phone numbers, or concerns..."
            icon={<Search size={18} />}
            className="patients-search-field"
          />

          <Badge
            variant="primary"
            dot
          >
            {filteredPatients.length}
            {" "}
            {filteredPatients.length === 1
              ? "patient"
              : "patients"}
          </Badge>
        </Card>

        {isLoading ? (
          <Card
            variant="soft"
            padding="large"
            className="patients-empty"
          >
            <UserRound size={40} />

            <h2>
              Loading patients...
            </h2>

            <p>
              Fetching patient records from PostgreSQL.
            </p>
          </Card>
        ) : loadError ? (
          <Card
            variant="soft"
            padding="large"
            className="patients-empty"
          >
            <UserRound size={40} />

            <h2>
              Could not load patients
            </h2>

            <p>
              {loadError}
            </p>

            <Button
              variant="primary"
              onClick={loadPatients}
            >
              Try Again
            </Button>
          </Card>
        ) : filteredPatients.length === 0 ? (
          <Card
            variant="soft"
            padding="large"
            className="patients-empty"
          >
            <UserRound size={40} />

            <h2>
              {searchTerm
                ? "No matching patients"
                : "No patients yet"}
            </h2>

            <p>
              {searchTerm
                ? "Try another search term or clear the search field."
                : "Add your first patient to begin managing appointments and payments."}
            </p>

            {!searchTerm && (
              <Button
                variant="primary"
                icon={<Plus size={17} />}
                onClick={openForm}
              >
                Add Patient
              </Button>
            )}
          </Card>
        ) : (
          <section className="patients-grid">
            {filteredPatients.map(
              (patient) => (
                <Card
                  key={patient.id}
                  interactive
                  className="patient-card"
                >
                  <div className="patient-card-top">
                    <div className="patient-avatar">
                      {getInitials(
                        patient.fullName
                      )}
                    </div>

                    <Button
                      variant="ghost"
                      size="small"
                      aria-label={`Delete ${patient.fullName}`}
                      className="patient-delete-button"
                      onClick={() =>
                        removePatient(
                          patient.id
                        )
                      }
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>

                  <h2>
                    {patient.fullName}
                  </h2>

                  <Badge
                    variant="success"
                    size="small"
                  >
                    <StatusDot color="success" />
                    Active
                  </Badge>

                  <div className="patient-details">
                    <div>
                      <span>
                        Caregiver
                      </span>

                      <strong>
                        {patient.caregiverName ||
                          "Not added"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Phone
                      </span>

                      <strong>
                        {patient.phone}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Main concern
                      </span>

                      <strong>
                        {patient.therapyConcern ||
                          "Not added"}
                      </strong>
                    </div>
                  </div>

                  <Button
                    variant="secondary"
                    fullWidth
                    onClick={() =>
                      navigate(
                        `/patients/${patient.id}`
                      )
                    }
                  >
                    Open Patient
                  </Button>
                </Card>
              )
            )}
          </section>
        )}

        <Modal
          isOpen={showForm}
          title="Add Patient"
          eyebrow="New patient"
          description="Add only the essential information needed to begin care."
          size="medium"
          onClose={closeForm}
          footer={
            <>
              <Button
                variant="secondary"
                onClick={closeForm}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="primary"
                form="add-patient-form"
              >
                Save Patient
              </Button>
            </>
          }
        >
          <form
            id="add-patient-form"
            className="patient-form-grid"
            onSubmit={handleSubmit}
          >
            <Input
              label="Full name"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Patient full name"
              required
              className="patient-form-wide"
            />

            <Input
              label="Date of birth"
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleChange}
            />

            <Input
              label="Phone"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+961..."
              icon={<Phone size={16} />}
              required
            />

            <Input
              label="Caregiver name"
              name="caregiverName"
              value={formData.caregiverName}
              onChange={handleChange}
              placeholder="Parent or caregiver"
              className="patient-form-wide"
            />

            <label className="patient-form-wide ui-field">
              <span className="ui-field-label">
                Main therapy concern
              </span>

              <textarea
                rows="4"
                name="therapyConcern"
                value={formData.therapyConcern}
                onChange={handleChange}
                placeholder="Example: Difficulty producing /s/ clearly"
                className="ui-input patient-concern-input"
              />
            </label>

            {error && (
              <div className="patient-form-error patient-form-wide">
                {error}
              </div>
            )}
          </form>
        </Modal>
      </div>
    </Layout>
  );
}

export default Patients;