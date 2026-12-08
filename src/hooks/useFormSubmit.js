import { useState } from "react";
import { apiRequest } from "../api/client";

const ENDPOINTS = {
  donor: "/api/donors",
  camp: "/api/camp-requests",
  volunteer: "/api/volunteers",
  contact: "/api/contact",
};

export function useFormSubmit() {
  const [status, setStatus] = useState("idle");

  return {
    status,
    submit: async (event, formType) => {
      event.preventDefault();
      const form = event.currentTarget;
      const body = Object.fromEntries(new FormData(form).entries());
      const endpoint = ENDPOINTS[formType];

      setStatus("loading");
      try {
        await apiRequest(endpoint, {
          method: "POST",
          body: JSON.stringify(body),
        });
        setStatus("done");
        form.reset();
      } catch (error) {
        setStatus("idle");
        window.alert(error.message || "Could not submit form. Please try again.");
      }
    },
    reset: () => setStatus("idle"),
  };
}
