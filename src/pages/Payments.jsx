import {
  CreditCard,
  DollarSign,
  FileText,
  Plus,
  Search,
  Trash2,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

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
  createPayment,
  deletePayment,
  getPayments,
  updatePayment,
} from "../api/paymentApi";

import {
  getPatients,
} from "../api/patientApi";

const SERVICES = [
  "Articulation Therapy",
  "Language Therapy",
  "Fluency Therapy",
  "Voice Therapy",
  "Assessment",
  "Parent Consultation",
  "Other Service",
];

const EMPTY_INVOICE_FORM = {
  patientId: "",
  service: SERVICES[0],
  serviceDate: "",
  totalAmount: "",
  paidAmount: "",
  note: "",
};

function Payments() {
  const [payments, setPayments] =
    useState([]);

  const [patients, setPatients] =
    useState([]);

  const [searchTerm, setSearchTerm] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("All");

  const [showForm, setShowForm] =
    useState(false);

  const [showReceiveForm, setShowReceiveForm] =
    useState(false);

  const [selectedPayment, setSelectedPayment] =
    useState(null);

  const [error, setError] =
    useState("");

  const [formData, setFormData] =
    useState(EMPTY_INVOICE_FORM);

  const [receiveData, setReceiveData] =
    useState({
      amount: "",
    });

  const [isLoading, setIsLoading] =
    useState(true);

  const [loadError, setLoadError] =
    useState("");

  async function loadPayments() {
    const result =
      await getPayments();

    setPayments(
      Array.isArray(result.payments)
        ? result.payments
        : []
    );
  }

  async function loadPatients() {
    const result =
      await getPatients();

    setPatients(
      Array.isArray(result.patients)
        ? result.patients
        : []
    );
  }

  useEffect(() => {
    let isMounted = true;

    async function loadPage() {
      try {
        setIsLoading(true);
        setLoadError("");

        await Promise.all([
          loadPayments(),
          loadPatients(),
        ]);
      } catch (loadPageError) {
        if (isMounted) {
          setLoadError(
            loadPageError.message ||
              "Could not load payments."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadPage();

    return () => {
      isMounted = false;
    };
  }, []);

  const paymentsWithPatients =
    useMemo(() => {
      return payments.map(
        (payment) => {
          const patient =
            patients.find(
              (item) =>
                String(item.id) ===
                String(
                  payment.patientId
                )
            );

          return {
            ...payment,

            patientName:
              patient?.fullName ||
              payment.patientName ||
              "Unknown Patient",
          };
        }
      );
    }, [
      payments,
      patients,
    ]);

  const filteredPayments =
    useMemo(() => {
      const search =
        searchTerm
          .trim()
          .toLowerCase();

      return paymentsWithPatients
        .filter((payment) => {
          const matchesSearch =
            !search ||
            payment.patientName
              .toLowerCase()
              .includes(search) ||
            payment.service
              ?.toLowerCase()
              .includes(search);

          const matchesStatus =
            statusFilter === "All" ||
            payment.status ===
              statusFilter;

          return (
            matchesSearch &&
            matchesStatus
          );
        })
        .sort(
          (first, second) =>
            new Date(
              second.createdAt || 0
            ) -
            new Date(
              first.createdAt || 0
            )
        );
    }, [
      paymentsWithPatients,
      searchTerm,
      statusFilter,
    ]);

  const totals = useMemo(() => {
    return paymentsWithPatients.reduce(
      (summary, payment) => {
        summary.total +=
          Number(
            payment.totalAmount
          ) || 0;

        summary.paid +=
          Number(
            payment.paidAmount
          ) || 0;

        summary.remaining +=
          Number(
            payment.remainingAmount
          ) || 0;

        return summary;
      },
      {
        total: 0,
        paid: 0,
        remaining: 0,
      }
    );
  }, [paymentsWithPatients]);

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
    setFormData(EMPTY_INVOICE_FORM);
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

  function closeReceiveForm() {
    setShowReceiveForm(false);
    setSelectedPayment(null);
    setReceiveData({
      amount: "",
    });
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!formData.patientId) {
      setError(
        "Please select a patient."
      );
      return;
    }

    if (!formData.serviceDate) {
      setError(
        "Please select the service date."
      );
      return;
    }

    if (
      Number(
        formData.totalAmount
      ) <= 0
    ) {
      setError(
        "Please enter a valid total fee."
      );
      return;
    }

    if (
      Number(
        formData.paidAmount
      ) >
      Number(
        formData.totalAmount
      )
    ) {
      setError(
        "The paid amount cannot be greater than the total fee."
      );
      return;
    }

    try {
      setError("");

      await createPayment({
        patientId:
          formData.patientId,
        service:
          formData.service,
        serviceDate:
          formData.serviceDate,
        totalAmount:
          Number(
            formData.totalAmount
          ),
        paidAmount:
          Number(
            formData.paidAmount
          ) || 0,
        paymentMethod: "Cash",
        note:
          formData.note.trim(),
      });

      closeForm();
      await loadPayments();
    } catch (createError) {
      setError(
        createError.message ||
          "Could not create the invoice."
      );
    }
  }

  async function removePayment(
    paymentId
  ) {
    const confirmed =
      window.confirm(
        "Delete this invoice?"
      );

    if (!confirmed) {
      return;
    }

    try {
      await deletePayment(
        paymentId
      );

      await loadPayments();
    } catch (deleteError) {
      window.alert(
        deleteError.message ||
          "Could not delete the invoice."
      );
    }
  }

  function openReceivePayment(payment) {
    setSelectedPayment(payment);

    setReceiveData({
      amount: "",
    });

    setError("");
    setShowReceiveForm(true);
  }

  async function handleReceivePayment(event) {
    event.preventDefault();

    if (!selectedPayment) {
      return;
    }

    const receivedAmount =
      Number(receiveData.amount);

    if (receivedAmount <= 0) {
      setError(
        "Please enter the received amount."
      );
      return;
    }

    if (
      receivedAmount >
      selectedPayment.remainingAmount
    ) {
      setError(
        "The received amount cannot be greater than the remaining balance."
      );
      return;
    }

    try {
      setError("");

      await updatePayment(
        selectedPayment.id,
        {
          paidAmount:
            Number(
              selectedPayment.paidAmount
            ) + receivedAmount,
          paymentDate:
            new Date()
              .toISOString()
              .slice(0, 10),
        }
      );

      closeReceiveForm();
      await loadPayments();
    } catch (receiveError) {
      setError(
        receiveError.message ||
          "Could not record the payment."
      );
    }
  }

  function formatMoney(value) {
    return new Intl.NumberFormat(
      "en-US",
      {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }
    ).format(
      Number(value) || 0
    );
  }

  function formatDate(dateValue) {
    if (!dateValue) {
      return "No date";
    }

    const date =
      new Date(
        `${dateValue}T00:00:00`
      );

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return dateValue;
    }

    return date.toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      }
    );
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

  function getBadgeVariant(status) {
    if (status === "Paid") {
      return "success";
    }

    if (status === "Partial") {
      return "warning";
    }

    return "danger";
  }

  function getDotColor(status) {
    if (status === "Paid") {
      return "success";
    }

    if (status === "Partial") {
      return "warning";
    }

    return "danger";
  }

  return (
    <Layout>
      <div className="payments-page">
        <PageHeader
          eyebrow="Clinic billing"
          title="Payments"
          description="Create invoices, record received payments, and track outstanding balances from one workspace."
          actions={
            <Button
              variant="primary"
              icon={<Plus size={17} />}
              onClick={openForm}
            >
              New Invoice
            </Button>
          }
        />

        {isLoading && (
          <Card
            variant="soft"
            padding="large"
            className="payments-empty"
          >
            <CreditCard size={40} />

            <h2>
              Loading payments...
            </h2>

            <p>
              Fetching invoices from PostgreSQL.
            </p>
          </Card>
        )}

        {loadError && (
          <Card
            variant="soft"
            padding="large"
            className="payments-empty"
          >
            <CreditCard size={40} />

            <h2>
              Could not load payments
            </h2>

            <p>
              {loadError}
            </p>
          </Card>
        )}

        {!isLoading && !loadError && (
        <section className="payments-summary">
          <Card className="payment-summary-card">
            <div>
              <FileText size={20} />
            </div>

            <span>
              Total Invoiced
            </span>

            <strong>
              {formatMoney(
                totals.total
              )}
            </strong>
          </Card>

          <Card className="payment-summary-card">
            <div>
              <DollarSign size={20} />
            </div>

            <span>
              Total Paid
            </span>

            <strong>
              {formatMoney(
                totals.paid
              )}
            </strong>
          </Card>

          <Card className="payment-summary-card">
            <div>
              <CreditCard size={20} />
            </div>

            <span>
              Remaining
            </span>

            <strong>
              {formatMoney(
                totals.remaining
              )}
            </strong>
          </Card>
        </section>
        )}

        {!isLoading && !loadError && (
        <Card
          variant="glass"
          padding="small"
          className="payments-toolbar"
        >
          <Input
            type="search"
            value={searchTerm}
            placeholder="Search patient or service..."
            onChange={(event) =>
              setSearchTerm(
                event.target.value
              )
            }
            icon={<Search size={18} />}
          />

          <label className="ui-field">
            <span className="ui-field-label">
              Status
            </span>

            <select
              className="ui-input"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value
                )
              }
            >
              <option value="All">
                All statuses
              </option>

              <option value="Unpaid">
                Unpaid
              </option>

              <option value="Partial">
                Partial
              </option>

              <option value="Paid">
                Paid
              </option>
            </select>
          </label>
        </Card>
        )}

        {!isLoading &&
        !loadError &&
        (filteredPayments.length === 0 ? (
          <Card
            variant="soft"
            padding="large"
            className="payments-empty"
          >
            <CreditCard size={40} />

            <h2>
              {searchTerm ||
              statusFilter !== "All"
                ? "No matching invoices"
                : "No invoices yet"}
            </h2>

            <p>
              {searchTerm ||
              statusFilter !== "All"
                ? "Try another search term or status filter."
                : "Create the first invoice to start tracking clinic payments."}
            </p>

            {!searchTerm &&
              statusFilter === "All" && (
              <Button
                variant="primary"
                icon={<Plus size={17} />}
                onClick={openForm}
              >
                New Invoice
              </Button>
            )}
          </Card>
        ) : (
          <section className="payments-list">
            {filteredPayments.map(
              (payment) => (
                <Card
                  key={payment.id}
                  interactive
                  padding="none"
                  className="payment-card"
                >
                  <div className="payment-card-main">
                    <div className="payment-avatar">
                      {getInitials(
                        payment.patientName
                      )}
                    </div>

                    <div className="payment-patient">
                      <span>
                        Patient
                      </span>

                      <strong>
                        {
                          payment.patientName
                        }
                      </strong>

                      <small>
                        {
                          payment.service
                        }
                      </small>
                    </div>

                    <div className="payment-detail">
                      <FileText size={17} />

                      <span>
                        <small>
                          Date
                        </small>

                        <strong>
                          {formatDate(
                            payment.serviceDate
                          )}
                        </strong>
                      </span>
                    </div>

                    <div className="payment-amounts">
                      <span>
                        Total

                        <strong>
                          {formatMoney(
                            payment.totalAmount
                          )}
                        </strong>
                      </span>

                      <span>
                        Paid

                        <strong>
                          {formatMoney(
                            payment.paidAmount
                          )}
                        </strong>
                      </span>

                      <span>
                        Remaining

                        <strong>
                          {formatMoney(
                            payment.remainingAmount
                          )}
                        </strong>
                      </span>
                    </div>

                    <Badge
                      variant={getBadgeVariant(
                        payment.status
                      )}
                      size="small"
                    >
                      <StatusDot
                        color={getDotColor(
                          payment.status
                        )}
                      />
                      {payment.status}
                    </Badge>

                    <Button
                      variant="ghost"
                      size="small"
                      aria-label="Delete invoice"
                      className="payment-delete-button"
                      onClick={() =>
                        removePayment(
                          payment.id
                        )
                      }
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>

                  <div className="payment-card-footer">
                    <span>
                      {payment.note ||
                        "No note added."}
                    </span>

                    {payment.remainingAmount >
                      0 && (
                      <Button
                        variant="primary"
                        size="small"
                        onClick={() =>
                          openReceivePayment(
                            payment
                          )
                        }
                      >
                        Receive Payment
                      </Button>
                    )}
                  </div>
                </Card>
              )
            )}
          </section>
        ))}

        <Modal
          isOpen={showForm}
          title="Create Invoice"
          eyebrow="New invoice"
          description="Add the service, fee, and any amount already received."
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
                form="invoice-form"
              >
                Save Invoice
              </Button>
            </>
          }
        >
          <form
            id="invoice-form"
            className="payment-form-grid"
            onSubmit={handleSubmit}
          >
            <label className="payment-form-wide ui-field">
              <span className="ui-field-label">
                Patient
              </span>

              <select
                name="patientId"
                value={formData.patientId}
                onChange={handleChange}
                className="ui-input"
              >
                <option value="">
                  Select patient
                </option>

                {patients.map(
                  (patient) => (
                    <option
                      key={patient.id}
                      value={patient.id}
                    >
                      {patient.fullName}
                    </option>
                  )
                )}
              </select>
            </label>

            <label className="payment-form-wide ui-field">
              <span className="ui-field-label">
                Service
              </span>

              <select
                name="service"
                value={formData.service}
                onChange={handleChange}
                className="ui-input"
              >
                {SERVICES.map(
                  (service) => (
                    <option
                      key={service}
                      value={service}
                    >
                      {service}
                    </option>
                  )
                )}
              </select>
            </label>

            <Input
              label="Service date"
              type="date"
              name="serviceDate"
              value={
                formData.serviceDate
              }
              onChange={handleChange}
              required
            />

            <Input
              label="Total fee"
              type="number"
              min="0"
              step="0.01"
              name="totalAmount"
              value={
                formData.totalAmount
              }
              onChange={handleChange}
              placeholder="0"
              required
            />

            <Input
              label="Amount paid"
              type="number"
              min="0"
              step="0.01"
              name="paidAmount"
              value={
                formData.paidAmount
              }
              onChange={handleChange}
              placeholder="0"
            />

            <label className="payment-form-wide ui-field">
              <span className="ui-field-label">
                Note
              </span>

              <textarea
                rows="4"
                name="note"
                value={formData.note}
                onChange={handleChange}
                placeholder="Optional note..."
                className="ui-input payment-note-input"
              />
            </label>

            {error && (
              <div className="payment-form-error payment-form-wide">
                {error}
              </div>
            )}
          </form>
        </Modal>

        <Modal
          isOpen={
            showReceiveForm &&
            Boolean(selectedPayment)
          }
          title="Receive Payment"
          eyebrow="Record payment"
          description="Record a payment against the selected invoice."
          size="small"
          onClose={closeReceiveForm}
          footer={
            <>
              <Button
                variant="secondary"
                onClick={closeReceiveForm}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="primary"
                form="receive-payment-form"
              >
                Save Payment
              </Button>
            </>
          }
        >
          {selectedPayment && (
            <form
              id="receive-payment-form"
              onSubmit={
                handleReceivePayment
              }
            >
              <div className="receive-payment-summary">
                <div>
                  <span>
                    Patient
                  </span>

                  <strong>
                    {
                      selectedPayment.patientName
                    }
                  </strong>
                </div>

                <div>
                  <span>
                    Remaining
                  </span>

                  <strong>
                    {formatMoney(
                      selectedPayment.remainingAmount
                    )}
                  </strong>
                </div>
              </div>

              <Input
                label="Amount received"
                type="number"
                min="0.01"
                step="0.01"
                max={
                  selectedPayment.remainingAmount
                }
                value={
                  receiveData.amount
                }
                onChange={(event) => {
                  setReceiveData({
                    amount:
                      event.target.value,
                  });

                  setError("");
                }}
                placeholder="Enter amount"
                required
              />

              {error && (
                <div className="payment-form-error">
                  {error}
                </div>
              )}
            </form>
          )}
        </Modal>
      </div>
    </Layout>
  );
}

export default Payments;