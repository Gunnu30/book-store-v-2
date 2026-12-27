import { createElement } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle, Package, Truck, Home as HomeIcon } from "lucide-react";

const steps = [
  { label: "Order Confirmed", desc: "Your payment has been verified.", icon: CheckCircle, done: true },
  { label: "Packed", desc: "Books are being prepared for dispatch.", icon: Package, done: true },
  { label: "In Transit", desc: "Your package will be handed to the courier soon.", icon: Truck, done: false },
  { label: "Delivered", desc: "Estimated delivery in 3–5 business days.", icon: HomeIcon, done: false },
];

const TrackOrder = () => {
  const [searchParams] = useSearchParams();
  const trackingId = searchParams.get("id");

  return (
    <div className="max-w-2xl mx-auto px-6 py-12 text-center">
      <div className="flex justify-center mb-4">
        <CheckCircle size={56} className="text-green-500" />
      </div>
      <h1 className="text-3xl font-bold mb-2">Order Tracking</h1>
      {trackingId ? (
        <p className="mb-8 opacity-80">
          Payment / Tracking ID: <strong className="font-mono text-[#D4AF37]">{trackingId}</strong>
        </p>
      ) : (
        <p className="mb-8 opacity-80">No tracking ID provided in the URL.</p>
      )}

      <div className="text-left border border-gray-600/40 rounded-xl p-6 space-y-5 mb-8">
        {steps.map(({ label, desc, icon, done }) => (
          <div key={label} className="flex items-start gap-4">
            {createElement(icon, {
              size: 24,
              className: done ? "text-green-500 shrink-0 mt-0.5" : "opacity-40 shrink-0 mt-0.5",
            })}
            <div>
              <h3 className={`font-semibold ${done ? "text-green-400" : "opacity-60"}`}>{label}</h3>
              <p className="text-sm opacity-75 m-0">{desc}</p>
            </div>
          </div>
        ))}
      </div>

      <Link
        to="/books"
        className="inline-block bg-[#0984e3] hover:bg-[#2454f3] text-white font-semibold px-6 py-3 rounded-lg transition-colors"
      >
        Continue Shopping
      </Link>
    </div>
  );
};

export default TrackOrder;
