"use client";

import Link from "next/link";
import { Card } from "@ui/components/card";
import { Badge } from "@ui/components/badge";
import { EyeIcon } from "@ui/icons";
import { useState, useEffect } from "react";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { ListTable } from "@ui/patterns/enterpriseTable";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { useAuth } from "@/context/AuthContext";
import { Box } from "@ui/components/box";
import { AppAdminTripSheetsButton1, AppAdminTripSheetsButton2, AppAdminTripSheetsInput1, Box2, Box3, Box4, Box5, Box6, Box7, Heading2, Paragraph2, Paragraph3, Row, Row2, Row3, Stack, Stack2, StyledCardContent, StyledCardHeader, StyledCardTitle, StyledSearchIcon, StyledSelectTrigger, Text2, Text3, StyledPlusIcon } from "./page.styled";

interface MockVehicle {
  id: number;
  vehicle_number: string;
  company?: string;
  model?: string;
}

interface TripSheet {
  id: string;
  date: string;
  vehicleId: number;
  vehicle: string;
  driver: string;
  client: string;
  status: string;
}

function getTripStatusVariant(status: string): "default" | "secondary" | "outline" {
  if (status === "Completed") return "default";
  if (status === "In Progress") return "secondary";
  return "outline";
}

const mockTripSheets: TripSheet[] = [
  {
    id: "TS-2024-001",
    date: "2024-01-08",
    vehicleId: 1,
    vehicle: "AP 02 AB 1234",
    driver: "Ramesh Kumar",
    client: "KIA Motors (Main Plant)",
    status: "Completed",
  },
  {
    id: "TS-2024-002",
    date: "2024-01-08",
    vehicleId: 2,
    vehicle: "AP 02 CD 5678",
    driver: "Suresh Babu",
    client: "Mobis India",
    status: "In Progress",
  },
  {
    id: "TS-2024-003",
    date: "2024-01-09",
    vehicleId: 3,
    vehicle: "AP 02 EF 9012",
    driver: "Mahesh V",
    client: "Sungwoo Hitech",
    status: "Scheduled",
  },
];

export default function TripSheetsPage() {
  const { loading: authLoading } = useAuth();
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [records, setRecords] = useState<TripSheet[]>([]);
  const [loading, setLoading] = useState(false);
  const [vehicles, setVehicles] = useState<MockVehicle[]>([]);

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const res = await fetch("/api/vehicles");
        if (res.ok) {
          const json = await res.json();
          setVehicles(json.data?.data ?? []);
        }
      } catch {
        /* non-fatal */
      }
    };
    fetchVehicles();
  }, []);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    if (selectedVehicleId) {
      // Simulate fetch
      timeoutId = setTimeout(() => {
        setRecords(
          mockTripSheets.filter(
            (r) => r.vehicleId.toString() === selectedVehicleId,
          ),
        );
        setLoading(false);
      }, 500);
    } else {
      timeoutId = setTimeout(() => {
        setRecords([]);
        setLoading(false);
      }, 0);
    }
    return () => clearTimeout(timeoutId);
  }, [selectedVehicleId]);

  const handleVehicleChange = (id: string) => {
    setLoading(true);
    setSelectedVehicleId(id);
  };

  if (authLoading) return <PageSkeleton variant="admin" />;

  return (
    <Box2>
      <Stack>
        <Box>
          {/* The mobile top bar already names the page. */}
          <Heading2 level={1}>
            Trip Sheets
          </Heading2>
          <Paragraph2>
            Manage and track all vehicle trips and assignments.
          </Paragraph2>
        </Box>
        <AppAdminTripSheetsButton1
          data-testid="app-admin-trip-sheets-button-1"
          asChild
        >
          <Link
            data-testid="app-admin-trip-sheets-link-1"
            href="/admin/trip-sheets/new"
          >
            <StyledPlusIcon size={16} /> Create Trip Sheet
          </Link>
        </AppAdminTripSheetsButton1>
      </Stack>

      <Row>
        <Select
          data-testid="app-admin-trip-sheets-select-1"
          value={selectedVehicleId}
          onValueChange={handleVehicleChange}
        >
          <StyledSelectTrigger>
            <SelectValue placeholder="Select Vehicle" />
          </StyledSelectTrigger>
          <SelectContent>
            {vehicles.map((v) => (
              <SelectItem key={v.id} value={v.id.toString()}>
                {v.vehicle_number} - {v.company} {v.model}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Row>

      {selectedVehicleId && (
        <Card data-testid="app-admin-trip-sheets-card-1">
          <StyledCardHeader>
            <Stack2>
              <StyledCardTitle>
                Trips for{" "}
                {
                  vehicles.find((v) => v.id.toString() === selectedVehicleId)
                    ?.vehicle_number
                }
              </StyledCardTitle>
              <Box3>
                <StyledSearchIcon size={16} />
                <AppAdminTripSheetsInput1
                  data-testid="app-admin-trip-sheets-input-1"
                  placeholder="Search trips..."
                />
              </Box3>
            </Stack2>
          </StyledCardHeader>
          <StyledCardContent>
            {/* Mobile Card View */}
            <Box4>
              {loading ? (
                <Paragraph3>
                  Loading...
                </Paragraph3>
              ) : records.length === 0 ? (
                <Paragraph3>
                  No trips found.
                </Paragraph3>
              ) : (
                records.map((trip) => (
                  <Box5
                    key={trip.id}
                  >
                    <Row2>
                      <Text2>{trip.id}</Text2>
                      <Badge variant={getTripStatusVariant(trip.status)}>
                        {trip.status}
                      </Badge>
                    </Row2>
                    <Box6>
                      <Box>Date: {trip.date}</Box>
                      <Box>Driver: {trip.driver}</Box>
                      <Box>Client: {trip.client}</Box>
                    </Box6>
                    <Row3>
                      <AppAdminTripSheetsButton2
                        data-testid="app-admin-trip-sheets-button-2"
                        variant="ghost"
                        size="sm"
                        disabled
                        title="Coming soon"
                      >
                        View
                      </AppAdminTripSheetsButton2>
                    </Row3>
                  </Box5>
                ))
              )}
            </Box4>

            {/* Desktop Table View */}
            <Box7>
              <ListTable<TripSheet> caption="Trip sheets"
                columns={[
                  {
                    key: "id",
                    header: "Trip ID",
                    cell: (row) => <Text3>{row.id}</Text3>,
                  },
                  {
                    key: "date",
                    header: "Date",
                    cell: (row) => row.date,
                  },
                  {
                    key: "driver",
                    header: "Driver",
                    cell: (row) => row.driver,
                  },
                  {
                    key: "client",
                    header: "Client",
                    cell: (row) => row.client,
                  },
                  {
                    key: "status",
                    header: "Status",
                    cell: (row) => (
                      <Badge variant={getTripStatusVariant(row.status)}>
                        {row.status}
                      </Badge>
                    ),
                  },
                ]}
                data={records}
                rowKey={(row) => row.id}
                loading={loading}
                emptyNode={
                  <Paragraph3>
                    No trips found.
                  </Paragraph3>
                }
                rowActions={[
                  {
                    key: "view",
                    label: "View",
                    icon: <EyeIcon size={14} />,
                    onClick: () => {},
                    disabled: () => true,
                    disabledTooltip: "Coming soon",
                  },
                ]}
              />
            </Box7>
          </StyledCardContent>
        </Card>
      )}
    </Box2>
  );
}

