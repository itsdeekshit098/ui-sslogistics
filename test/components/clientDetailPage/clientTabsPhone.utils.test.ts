import { describe, expect, it } from "vitest";
import { contactRoleLine, deploymentTermsLine, deploymentTitle } from "@/components/clientDetailPage/clientTabsPhone.utils";
import type { ClientDeployment } from "@/components/clientsPage/clientsPage.types";

const dep = (over: Partial<ClientDeployment> = {}) =>
  ({ id: 1, client_id: 1, vehicle_id: null, quantity: 2, vehicle_type: "BUS", seating_capacity: 40, truck_type: null, container_length: null,
    axle_type: null, container_body_type: null, monthly_rate: null, start_date: null, end_date: null, is_active: true, notes: null, vehicles: null, ...over }) as ClientDeployment;

describe("client tabs on a phone", () => {
  it("joins a contact's role and designation", () => {
    expect(contactRoleLine({ role: "Accounts", designation: "Manager" })).toBe("Accounts · Manager");
    expect(contactRoleLine({ role: null, designation: null })).toBe("");
  });

  it("titles a deployment by plate, or by count and type", () => {
    expect(deploymentTitle(dep())).toBe("2 × Bus");
    expect(deploymentTitle(dep({ vehicles: { id: 9, vehicle_number: "TN 09 AB 1234", company: null, model: null } }))).toBe("TN 09 AB 1234");
  });

  it("puts the rate and dates on one line", () => {
    expect(deploymentTermsLine(dep({ monthly_rate: 85000, start_date: "2026-11-01" }))).toBe("₹85,000 a month · from 1 Nov");
    expect(deploymentTermsLine(dep({ start_date: "2026-10-15", end_date: "2026-11-30" }))).toBe("15 Oct to 30 Nov");
    expect(deploymentTermsLine(dep())).toBe("");
  });
});
