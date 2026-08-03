import {
  CreditCard,
  DollarSign,
  FileText,
  Receipt,
  Search,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  Badge,
  Button,
  Card,
  Input,
  StatusDot,
} from "../ui";

import {
  getPaymentsByPatientId,
} from "../../data/paymentStorage";

function PaymentsTab({
  patientId,
}) {
  const navigate =
    useNavigate();

  const [payments, setPayments] =
    useState([]);

  const [searchTerm, setSearchTerm] =
    useState("");

  function loadPayments() {
    const patientPayments =
      getPaymentsByPatientId(
        patientId
      );

    setPayments(
      Array.isArray(
        patientPayments
      )
        ? patientPayments
        : []
    );
  }

  useEffect(() => {
    loadPayments();

    function handleUpdate() {
      loadPayments();
    }

    window.addEventListener(
      "speechcare-payments-updated",
      handleUpdate
    );

    return () => {
      window.removeEventListener(
        "speechcare-payments-updated",
        handleUpdate
      );
    };
  }, [patientId]);

  const filteredPayments =
    useMemo(() => {
      const search =
        searchTerm
          .trim()
          .toLowerCase();

      return payments.filter(
        (payment) => {
          if (!search) {
            return true;
          }

          return (
            payment.service
              ?.toLowerCase()
              .includes(search) ||
            payment.serviceName
              ?.toLowerCase()
              .includes(search) ||
            payment.invoiceNumber
              ?.toLowerCase()
              .includes(search)
          );
        }
      );
    }, [
      payments,
      searchTerm,
    ]);

  const analytics =
    useMemo(() => {
      const totalBilled =
        payments.reduce(
          (sum, payment) =>
            sum +
            Number(
              payment.totalAmount
            ),
          0
        );

      const totalPaid =
        payments.reduce(
          (sum, payment) =>
            sum +
            Number(
              payment.paidAmount
            ),
          0
        );

      const totalRemaining =
        payments.reduce(
          (sum, payment) =>
            sum +
            Number(
              payment.remainingAmount
            ),
          0
        );

      return {
        invoices:
          payments.length,

        totalBilled,

        totalPaid,

        totalRemaining,
      };
    }, [payments]);

  function money(value) {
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

  function badgeVariant(
    status
  ) {
    if (status === "Paid") {
      return "success";
    }

    if (status === "Partial") {
      return "warning";
    }

    return "danger";
  }

  function badgeColor(
    status
  ) {
    if (status === "Paid") {
      return "success";
    }

    if (status === "Partial") {
      return "warning";
    }

    return "danger";
  }

  return (
    <section className="patient-payments-tab">
      <Card
        variant="glass"
        className="patient-payments-header"
      >
        <div>
          <span>
            Financial overview
          </span>

          <h2>
            Payments
          </h2>

          <p>
            Review this patient’s invoices,
            collected amounts, and outstanding
            balance.
          </p>
        </div>

        <Button
          variant="primary"
          icon={
            <CreditCard size={17} />
          }
          onClick={() =>
            navigate("/payments")
          }
        >
          Open Payments
        </Button>
      </Card>

      <section className="patient-payments-summary">
        <Card className="patient-payment-summary-card">
          <div>
            <FileText size={20} />
          </div>

          <span>
            Total Billed
          </span>

          <strong>
            {money(
              analytics.totalBilled
            )}
          </strong>
        </Card>

        <Card className="patient-payment-summary-card">
          <div>
            <DollarSign size={20} />
          </div>

          <span>
            Total Paid
          </span>

          <strong>
            {money(
              analytics.totalPaid
            )}
          </strong>
        </Card>

        <Card className="patient-payment-summary-card">
          <div>
            <CreditCard size={20} />
          </div>

          <span>
            Outstanding
          </span>

          <strong>
            {money(
              analytics.totalRemaining
            )}
          </strong>
        </Card>

        <Card className="patient-payment-summary-card">
          <div>
            <Receipt size={20} />
          </div>

          <span>
            Invoices
          </span>

          <strong>
            {analytics.invoices}
          </strong>
        </Card>
      </section>

      <Card
        variant="glass"
        padding="small"
        className="patient-payments-toolbar"
      >
        <Input
          type="search"
          value={searchTerm}
          onChange={(event) =>
            setSearchTerm(
              event.target.value
            )
          }
          placeholder="Search invoice or service..."
          icon={
            <Search size={18} />
          }
        />
      </Card>

      {filteredPayments.length === 0 ? (
        <Card
          variant="soft"
          padding="large"
          className="patient-payments-empty"
        >
          <Receipt size={40} />

          <h3>
            {searchTerm
              ? "No matching invoices"
              : "No invoices yet"}
          </h3>

          <p>
            {searchTerm
              ? "Try another invoice number or service name."
              : "Create an invoice from the main Payments page."}
          </p>

          {!searchTerm && (
            <Button
              variant="primary"
              onClick={() =>
                navigate("/payments")
              }
            >
              Open Payments
            </Button>
          )}
        </Card>
      ) : (
        <section className="patient-payment-list">
          {filteredPayments.map(
            (payment) => (
              <Card
                key={payment.id}
                interactive
                className="patient-payment-card"
              >
                <div className="patient-payment-card-header">
                  <div>
                    <Badge
                      variant="primary"
                      size="small"
                    >
                      {payment.invoiceNumber ||
                        "Invoice"}
                    </Badge>

                    <h3>
                      {payment.serviceName ||
                        payment.service ||
                        "Clinical Service"}
                    </h3>

                    <p>
                      {payment.serviceDate ||
                        "No service date"}
                    </p>
                  </div>

                  <Badge
                    variant={badgeVariant(
                      payment.status
                    )}
                    size="small"
                  >
                    <StatusDot
                      color={badgeColor(
                        payment.status
                      )}
                    />

                    {payment.status}
                  </Badge>
                </div>

                <div className="patient-payment-amounts">
                  <div>
                    <span>
                      Total
                    </span>

                    <strong>
                      {money(
                        payment.totalAmount
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Paid
                    </span>

                    <strong>
                      {money(
                        payment.paidAmount
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Remaining
                    </span>

                    <strong>
                      {money(
                        payment.remainingAmount
                      )}
                    </strong>
                  </div>
                </div>

                <div className="patient-payment-note">
                  <span>
                    Note
                  </span>

                  <p>
                    {payment.note ||
                      "No payment note added."}
                  </p>
                </div>
              </Card>
            )
          )}
        </section>
      )}
    </section>
  );
}

export default PaymentsTab;