import { API_URL } from "@/config/api";
import { selectuser } from "@/Feature/Userslice";
import { runRazorpayCheckout } from "@/utils/razorpay";
import axios from "axios";
import { CheckCircle, Loader2 } from "lucide-react";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

const plans = [
  {
    id: "free",
    name: "Free",
    price: 0,
    limit: "1 internship/month",
    features: ["Basic internship posting", "Monthly reset"],
  },
  {
    id: "bronze",
    name: "Bronze",
    price: 100,
    limit: "3 internships/month",
    features: ["3 internship posts", "Email invoice"],
  },
  {
    id: "silver",
    name: "Silver",
    price: 300,
    limit: "5 internships/month",
    features: ["5 internship posts", "Email invoice"],
  },
  {
    id: "gold",
    name: "Gold",
    price: 1000,
    limit: "Unlimited internships",
    features: ["Unlimited posting", "Email invoice"],
  },
];

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error || fallback;
  }
  return fallback;
};

const SubscriptionPlans = () => {
  const user = useSelector(selectuser);
  const [loadingPlan, setLoadingPlan] = useState("");

  const verifyPlan = async ({
    plan,
    orderId,
    paymentId,
    signature,
  }: {
    plan: string;
    orderId: string;
    paymentId: string;
    signature: string;
  }) => {
    await axios.post(`${API_URL}/subscriptions/verify`, {
      userId: user?.uid || user?.email,
      email: user?.email,
      plan,
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    });
    toast.success("Subscription activated.");
  };

  const handleSubscribe = async (planId: string) => {
    if (!user) {
      toast.error("Please sign in before subscribing.");
      return;
    }

    try {
      setLoadingPlan(planId);
      const res = await axios.post(`${API_URL}/subscriptions/order`, {
        userId: user.uid || user.email,
        plan: planId,
      });

      const { order } = res.data;
      const selectedPlan = plans.find((plan) => plan.id === planId);

      if (order.development || !process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
        await verifyPlan({
          plan: planId,
          orderId: order.id,
          paymentId: `pay_dev_${Date.now()}`,
          signature: "development",
        });
        return;
      }

      await runRazorpayCheckout({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "InterArea",
        description: `${selectedPlan?.name || "Subscription"} plan`,
        order_id: order.id,
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: {
          color: "#2563eb",
        },
        handler: async (response) => {
          await verifyPlan({
            plan: planId,
            orderId: response.razorpay_order_id,
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature,
          });
        },
      });
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to process subscription."));
    } finally {
      setLoadingPlan("");
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Subscription Plans</h1>
          <p className="mt-2 text-gray-600">
            Payments are accepted only between 10:00 AM IST and 11:00 AM IST.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <div key={plan.id} className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900">{plan.name}</h2>
              <p className="mt-3 text-3xl font-bold text-blue-600">
                ₹{plan.price}
                <span className="text-sm font-normal text-gray-500">/month</span>
              </p>
              <p className="mt-2 text-gray-700">{plan.limit}</p>

              <ul className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-gray-600">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    {feature}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => handleSubscribe(plan.id)}
                disabled={loadingPlan === plan.id}
                className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loadingPlan === plan.id ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Processing...
                  </span>
                ) : plan.price === 0 ? (
                  "Activate"
                ) : (
                  "Pay with Razorpay"
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
};

export default SubscriptionPlans;
