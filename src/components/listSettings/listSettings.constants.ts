/**
 * The lists that can be managed here. A list only needs adding to this array
 * to become editable: the table and the API are generic
 * (see sql/29_add_lookup_options.sql).
 */
export const LISTS = [
  /** `label` is what a phone's picker says; `name` and `use` are for the wide page. */
  { key: "loan_type", label: "Loan Types", name: "Loan types", use: "add a loan" },
  { key: "client_type", label: "Client Types", name: "Client types", use: "add a client" },
  { key: "contact_role", label: "Contact Roles", name: "Contact roles", use: "add a contact" },
  { key: "payment_method", label: "Payment Methods", name: "Payment methods", use: "add a payment" },
  { key: "bank_name", label: "Bank Names", name: "Bank names", use: "add a bank account" },
];
