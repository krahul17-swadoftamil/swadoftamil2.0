import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import api from "../api";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function SubscriptionPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    delivery_address: "",
    delivery_instructions: "",
    start_date: "",
    custom_days: [],
    billing_cycle_days: 30,
  });

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get("/subscription-plans/");
      setPlans(Array.isArray(response?.data) ? response.data : []);
    } catch (err) {
      console.error("Error fetching plans:", err);
      setError("Plans are unavailable right now. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handlePlanSelect = (plan) => {
    setSelectedPlan(plan);
    setFormData((prev) => ({
      ...prev,
      billing_cycle_days: plan.plan_type === "daily" ? 30 : plan.plan_type === "weekly" ? 7 : 30,
    }));
    setShowForm(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCustomDaysChange = (dayIndex) => {
    setFormData((prev) => ({
      ...prev,
      custom_days: prev.custom_days.includes(dayIndex)
        ? prev.custom_days.filter((d) => d !== dayIndex)
        : [...prev.custom_days, dayIndex],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPlan) return;

    try {
      const subscriptionData = {
        ...formData,
        plan: selectedPlan.id,
        start_date: formData.start_date || new Date().toISOString().split("T")[0],
      };

      await api.post("/subscriptions/", subscriptionData);
      alert("Subscription created successfully!");
      setShowForm(false);
      setSelectedPlan(null);
      setFormData({
        customer_name: "",
        customer_email: "",
        customer_phone: "",
        delivery_address: "",
        delivery_instructions: "",
        start_date: "",
        custom_days: [],
        billing_cycle_days: 30,
      });
    } catch (err) {
      console.error("Error creating subscription:", err);
      alert("Error creating subscription. Please try again.");
    }
  };

  const getDiscountedPrice = (plan, cycleDays) => {
    if (!plan) return 0;
    if (cycleDays >= 30 && plan.plan_type === "daily") {
      const discount = plan.base_price * (plan.monthly_discount_percent / 100);
      return plan.base_price - discount;
    }
    return plan.base_price;
  };

  const summary = useMemo(() => {
    if (!selectedPlan) return null;
    return {
      price: getDiscountedPrice(selectedPlan, formData.billing_cycle_days),
      cycleDays: formData.billing_cycle_days,
      planName: selectedPlan.name,
      basePrice: selectedPlan.base_price,
    };
  }, [selectedPlan, formData.billing_cycle_days]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#f8f3ea] via-[#fffdf9] to-[#efe6d6]">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-amber-200 border-t-amber-600 animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">Loading subscription plans</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f8f3ea,_#fffdf9_45%,_#efe6d6_100%)] text-foreground">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4 mb-12"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-white/70 px-4 py-2 text-xs uppercase tracking-[0.2em] text-amber-700">
            Subscription Kitchen
          </div>
          <h1 className="text-4xl sm:text-5xl font-heading font-bold">
            Breakfasts delivered on your schedule.
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Choose a plan, lock in your favorites, and let us handle the rest. Pause or switch any time.
          </p>
        </motion.div>

        {error && (
          <div className="mb-10 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-rose-700 text-sm">
            {error}
          </div>
        )}

        {!showForm ? (
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className="rounded-3xl border border-slate-200/70 bg-white/80 backdrop-blur-xl shadow-lg shadow-amber-500/10 overflow-hidden"
              >
                <div className="p-6 bg-gradient-to-br from-amber-700 to-orange-700 text-white">
                  <p className="text-xs uppercase tracking-[0.2em] text-amber-100">{plan.plan_type}</p>
                  <h3 className="text-2xl font-bold mt-2">{plan.name}</h3>
                  <p className="text-sm text-amber-100 mt-2">{plan.description}</p>
                </div>

                <div className="p-6 space-y-5">
                  <div className="text-center">
                    <div className="text-3xl font-bold">?{getDiscountedPrice(plan, 30)}</div>
                    <div className="text-sm text-muted-foreground">per month</div>
                    {plan.monthly_discount_percent > 0 && plan.plan_type === "daily" && (
                      <div className="text-xs text-emerald-600 mt-2">
                        {plan.monthly_discount_percent}% off monthly billing
                      </div>
                    )}
                  </div>

                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>Delivery cadence matched to your plan</li>
                    <li>Fresh menu rotation, same Tamil flavors</li>
                    <li>Pause, switch, or cancel any time</li>
                  </ul>

                  <button
                    onClick={() => handlePlanSelect(plan)}
                    className="w-full py-3 rounded-2xl font-semibold text-white bg-gradient-to-r from-amber-700 to-orange-700 hover:from-amber-600 hover:to-orange-600 transition-colors"
                  >
                    Choose Plan
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8"
          >
            <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200/70 bg-white/85 backdrop-blur-xl p-6 sm:p-8 shadow-lg">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Subscribe to</p>
                  <h2 className="text-2xl font-heading font-semibold">{selectedPlan?.name}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="h-9 w-9 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100"
                >
                  X
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <label className="space-y-2 text-sm font-medium">
                  Full Name
                  <input
                    type="text"
                    name="customer_name"
                    value={formData.customer_name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                  />
                </label>
                <label className="space-y-2 text-sm font-medium">
                  Phone Number
                  <input
                    type="tel"
                    name="customer_phone"
                    value={formData.customer_phone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                  />
                </label>
              </div>

              <label className="space-y-2 text-sm font-medium block mt-4">
                Email Address
                <input
                  type="email"
                  name="customer_email"
                  value={formData.customer_email}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                />
              </label>

              <label className="space-y-2 text-sm font-medium block mt-4">
                Delivery Address
                <textarea
                  name="delivery_address"
                  value={formData.delivery_address}
                  onChange={handleInputChange}
                  required
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                />
              </label>

              <label className="space-y-2 text-sm font-medium block mt-4">
                Delivery Instructions
                <textarea
                  name="delivery_instructions"
                  value={formData.delivery_instructions}
                  onChange={handleInputChange}
                  rows={2}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                />
              </label>

              <label className="space-y-2 text-sm font-medium block mt-4">
                Start Date
                <input
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split("T")[0]}
                  required
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                />
              </label>

              {selectedPlan?.plan_type === "custom" && (
                <div className="mt-5">
                  <p className="text-sm font-medium mb-3">Delivery Days</p>
                  <div className="grid grid-cols-7 gap-2">
                    {DAYS.map((day, index) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => handleCustomDaysChange(index)}
                        className={`py-2 text-xs font-semibold rounded-xl border transition-colors ${
                          formData.custom_days.includes(index)
                            ? "bg-amber-600 text-white border-amber-600"
                            : "bg-white text-slate-700 border-slate-200 hover:border-amber-300"
                        }`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full mt-6 py-3.5 rounded-2xl font-semibold text-white bg-gradient-to-r from-amber-700 to-orange-700 hover:from-amber-600 hover:to-orange-600 transition-colors"
              >
                Create Subscription
              </button>
            </form>

            <aside className="rounded-3xl border border-slate-200/70 bg-white/80 backdrop-blur-xl p-6 sm:p-8 shadow-lg space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Summary</p>
                <h3 className="text-2xl font-heading font-semibold">Your plan</h3>
              </div>

              {summary && (
                <div className="space-y-3 text-sm text-muted-foreground">
                  <div className="flex items-center justify-between">
                    <span>Plan</span>
                    <span className="font-semibold text-foreground">{summary.planName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Base Price</span>
                    <span className="font-semibold text-foreground">?{summary.basePrice}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Billing Cycle</span>
                    <span className="font-semibold text-foreground">{summary.cycleDays} days</span>
                  </div>
                  <div className="h-px bg-slate-200/70" />
                  <div className="flex items-center justify-between text-base">
                    <span>Total</span>
                    <span className="font-semibold text-amber-700">?{summary.price}</span>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-amber-200/70 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Pause or change your plan anytime before the next billing cycle.
              </div>
            </aside>
          </motion.div>
        )}
      </div>
    </div>
  );
}
