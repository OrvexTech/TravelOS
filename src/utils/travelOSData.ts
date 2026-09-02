/* =========================================================
   TravelOS CRM
   Shared Data Helpers
========================================================= */

export const STORAGE_KEYS = {
  customers: "travelos_customers",
  passports: "travelos_passports_v1",
  visas: "travelos_visas_v2",
  tickets: "travelos_tickets_v1",
  invoices: "travelos_invoices",
  staff: "travelos_staff_v1",
  settings: "travelos_settings_v1",
} as const;

/* =========================================================
   Generic LocalStorage Reader
========================================================= */

export function getStoredData<T>(
  key: string,
  fallback: T
): T {
  try {
    const saved =
      localStorage.getItem(key);

    if (!saved) {
      return fallback;
    }

    const parsed =
      JSON.parse(saved);

    return parsed as T;
  } catch {
    return fallback;
  }
}

/* =========================================================
   Generic LocalStorage Writer
========================================================= */

export function setStoredData<T>(
  key: string,
  data: T
) {
  localStorage.setItem(
    key,
    JSON.stringify(data)
  );
}

/* =========================================================
   Generate Customer ID
========================================================= */

export function generateCustomerId(
  existingIds: string[]
) {
  const numbers =
    existingIds
      .map((id) => {
        const match =
          id.match(/CUS-(\d+)/);

        return match
          ? Number(match[1])
          : 0;
      })
      .filter(
        (number) => number > 0
      );

  const max =
    numbers.length > 0
      ? Math.max(...numbers)
      : 0;

  return `CUS-${String(
    max + 1
  ).padStart(5, "0")}`;
}

/* =========================================================
   Find Customer By ID
========================================================= */

export function findCustomerById<
  T extends {
    customerId?: string;
    id?: string | number;
  }
>(
  customers: T[],
  customerId: string
) {
  return customers.find(
    (customer) =>
      customer.customerId ===
      customerId ||
      String(customer.id) ===
        String(customerId)
  );
}

/* =========================================================
   Find Record By Customer ID
========================================================= */

export function findByCustomerId<
  T extends {
    customerId?: string;
  }
>(
  records: T[],
  customerId: string
) {
  return records.filter(
    (record) =>
      record.customerId ===
      customerId
  );
}

