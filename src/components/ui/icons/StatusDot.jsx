function StatusDot({
  color = "success",
}) {
  return (
    <span
      className={`ui-status-dot ui-status-${color}`}
    />
  );
}

export default StatusDot;