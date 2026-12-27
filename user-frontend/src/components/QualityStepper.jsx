const QuantityStepper = ({
  quantity,
  onChange,
  min = 1,
  max = Infinity,
  disabled = false,
  size = "md",
}) => {
  const current = Number(quantity || min);
  const canDecrement = !disabled && current > min;
  const canIncrement = !disabled && current < max;

  const pad = size === "sm" ? "4px 10px" : "6px 14px";
  const fontSize = size === "sm" ? "16px" : "18px";

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "10px",
        border: "1px solid #444",
        borderRadius: "8px",
        padding: "4px 8px",
        backgroundColor: "#11142d",
      }}
    >
      <button
        type="button"
        onClick={() => canDecrement && onChange(current - 1)}
        disabled={!canDecrement}
        aria-label="Decrease quantity"
        style={{
          padding: pad,
          fontSize,
          lineHeight: 1,
          border: "none",
          borderRadius: "6px",
          cursor: canDecrement ? "pointer" : "not-allowed",
          opacity: canDecrement ? 1 : 0.4,
          backgroundColor: "#252a54",
          color: "#fff",
        }}
      >
        -
      </button>

      <strong style={{ minWidth: "24px", textAlign: "center", fontSize }}>
        {current}
      </strong>

      <button
        type="button"
        onClick={() => canIncrement && onChange(current + 1)}
        disabled={!canIncrement}
        aria-label="Increase quantity"
        style={{
          padding: pad,
          fontSize,
          lineHeight: 1,
          border: "none",
          borderRadius: "6px",
          cursor: canIncrement ? "pointer" : "not-allowed",
          opacity: canIncrement ? 1 : 0.4,
          backgroundColor: "#0984e3",
          color: "#fff",
        }}
      >
        +
      </button>
    </div>
  );
};

export default QuantityStepper;