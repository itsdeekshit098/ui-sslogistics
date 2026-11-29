"use client";

import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription } from "@ui/components/card";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import { Textarea } from "@ui/components/textarea";
import { ChevronLeftIcon } from "@ui/icons";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@ui/components/select";
import type { FillType, PaymentMethod } from "../dieselRecords.types";
import { Box } from "@ui/components/box";
import { Box2, Box3, Box4, Box5, Box6, Grid, Grid2, Heading2, Paragraph2, Paragraph3, Row, Row2, Row3, Stack, StyledAlertTriangleIcon, StyledButton, StyledButton2, StyledButton3, StyledCardContent, StyledSpinner, Text2, StyledSaveIcon } from "./page.styled";

interface VehicleOption {
  id: number;
  vehicle_number: string;
  company: string;
  model: string;
  expected_kml: number | null;
  tank_capacity: number | null;
}

export default function NewDieselRecordPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    time: new Date().toTimeString().split(" ")[0].substring(0, 5),
    vehicleId: "",
    driverName: "",
    fillType: "full" as FillType,
    fuelLitres: "",
    pricePerL: "",
    currentOdo: "",
    station: "",
    paymentMethod: "" as PaymentMethod | "",
    receiptNumber: "",
    notes: "",
  });

  const [vehicles, setVehicles] = useState<VehicleOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingVehicles, setLoadingVehicles] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  // Fetch vehicles from API
  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const res = await fetch("/api/vehicles");
        if (res.ok) {
          const json = await res.json();
          setVehicles(json.data?.data ?? []);
        }
      } catch {
        // non-fatal
      } finally {
        setLoadingVehicles(false);
      }
    };
    fetchVehicles();
  }, []);

  // Client-side warnings
  const selectedVehicle = vehicles.find(
    (v) => v.id.toString() === formData.vehicleId,
  );

  const checkWarnings = useCallback(() => {
    const w: string[] = [];
    const litres = parseFloat(formData.fuelLitres);
    const tank = selectedVehicle?.tank_capacity;

    if (tank && litres > tank) {
      w.push(`Fuel (${litres}L) exceeds tank capacity (${tank}L)`);
    }
    if (
      formData.fillType === "full" &&
      tank &&
      litres < tank * 0.3 &&
      litres > 0
    ) {
      w.push(
        `Only ${litres}L for a full fill? Tank capacity is ${tank}L. Are you sure this is a full fill?`,
      );
    }
    setWarnings(w);
  }, [formData.fuelLitres, formData.fillType, selectedVehicle?.tank_capacity]);

  useEffect(() => {
    checkWarnings();
  }, [checkWarnings]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    setError(null);
  };

  const handleSubmit = async () => {
    // Client validations
    if (
      !formData.vehicleId ||
      !formData.driverName ||
      !formData.fuelLitres ||
      !formData.pricePerL ||
      !formData.currentOdo
    ) {
      setError("Please fill all mandatory fields");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const fillDate = new Date(
        `${formData.date}T${formData.time}:00`,
      ).toISOString();

      const payload = {
        vehicle_id: parseInt(formData.vehicleId),
        driver_name: formData.driverName,
        fill_date: fillDate,
        fill_type: formData.fillType,
        fuel_litres: parseFloat(formData.fuelLitres),
        price_per_l: parseFloat(formData.pricePerL),
        current_odo: parseFloat(formData.currentOdo),
        station: formData.station || undefined,
        payment_method: formData.paymentMethod || undefined,
        receipt_number: formData.receiptNumber || undefined,
        notes: formData.notes || undefined,
      };

      const response = await fetch("/api/diesel-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        router.push("/admin/diesel-records");
      } else {
        setError(data.error || "Failed to save record");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box2>
      <Row>
        <StyledButton variant="ghost" size="icon" asChild>
          <Link href="/admin/diesel-records" aria-label="Back to diesel records">
            <ChevronLeftIcon size={16} />
          </Link>
        </StyledButton>
        <Box>
          <Heading2 level={1}>
            New Diesel Entry
          </Heading2>
          <Paragraph2>
            Record fuel consumption for a vehicle.
          </Paragraph2>
        </Box>
      </Row>

      <Grid>
        {/* Error Banner */}
        {error && (
          <Box3>
            {error}
          </Box3>
        )}

        {/* Warnings */}
        {warnings.length > 0 && (
          <Box4>
            {warnings.map((w, i) => (
              <Row2
                key={i}
              >
                <StyledAlertTriangleIcon size={16} />
                {w}
              </Row2>
            ))}
          </Box4>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Fuel Details</CardTitle>
            <CardDescription>Enter the fuel filling details.</CardDescription>
          </CardHeader>
          <StyledCardContent>
            {/* Date & Time */}
            <Grid2>
              <Box5>
                <Label htmlFor="date">Date *</Label>
                <Input disabled={loading}
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={handleChange}
                />
              </Box5>
              <Box5>
                <Label htmlFor="time">Time *</Label>
                <Input disabled={loading}
                  id="time"
                  type="time"
                  value={formData.time}
                  onChange={handleChange}
                />
              </Box5>
            </Grid2>

            {/* Vehicle */}
            <Box5>
              <Label htmlFor="vehicleId">Vehicle *</Label>
              <Select disabled={loading || loadingVehicles}
                value={formData.vehicleId}
                onValueChange={(v) => {
                  setFormData((prev) => ({ ...prev, vehicleId: v }));
                  setError(null);
                }}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      loadingVehicles ? "Loading vehicles..." : "Select Vehicle"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.map((v) => (
                    <SelectItem key={v.id} value={v.id.toString()}>
                      {v.vehicle_number} — {v.company} {v.model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedVehicle && (
                <Paragraph3>
                  Tank: {selectedVehicle.tank_capacity ?? "—"}L · Exp Km/L:{" "}
                  {selectedVehicle.expected_kml ?? "—"}
                </Paragraph3>
              )}
            </Box5>

            {/* Driver */}
            <Box5>
              <Label htmlFor="driverName">Driver Name *</Label>
              <Input disabled={loading}
                id="driverName"
                placeholder="Driver Name"
                value={formData.driverName}
                onChange={handleChange}
              />
            </Box5>

            {/* Fill Type */}
            <Box5>
              <Label>Fill Type *</Label>
              <Row3>
                <StyledButton2
                  type="button"
                  disabled={loading}
                  variant={formData.fillType === "full" ? "default" : "outline"}
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, fillType: "full" }))
                  }
                >
                  Full Fill
                </StyledButton2>
                <StyledButton2
                  type="button"
                  disabled={loading}
                  variant={
                    formData.fillType === "partial" ? "default" : "outline"
                  }
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, fillType: "partial" }))
                  }
                >
                  Partial Fill
                </StyledButton2>
              </Row3>
            </Box5>

            {/* Fuel & Price */}
            <Grid2>
              <Box5>
                <Label htmlFor="fuelLitres">Fuel Added (Litres) *</Label>
                <Input disabled={loading}
                  id="fuelLitres"
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  value={formData.fuelLitres}
                  onChange={handleChange}
                />
              </Box5>
              <Box5>
                <Label htmlFor="pricePerL">Price per L (₹) *</Label>
                <Input disabled={loading}
                  id="pricePerL"
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  value={formData.pricePerL}
                  onChange={handleChange}
                />
              </Box5>
            </Grid2>

            {/* Computed Amount */}
            {formData.fuelLitres && formData.pricePerL && (
              <Box6>
                Amount:{" "}
                <Text2>
                  ₹
                  {(
                    parseFloat(formData.fuelLitres) *
                    parseFloat(formData.pricePerL)
                  ).toFixed(2)}
                </Text2>
              </Box6>
            )}

            {/* Odometer & Station */}
            <Grid2>
              <Box5>
                <Label htmlFor="currentOdo">Current Odometer (km) *</Label>
                <Input disabled={loading}
                  id="currentOdo"
                  type="number"
                  placeholder="0"
                  min="0"
                  value={formData.currentOdo}
                  onChange={handleChange}
                />
              </Box5>
              <Box5>
                <Label htmlFor="station">Fuel Station</Label>
                <Input disabled={loading}
                  id="station"
                  placeholder="Station Name / Location"
                  value={formData.station}
                  onChange={handleChange}
                />
              </Box5>
            </Grid2>

            {/* Payment & Receipt */}
            <Grid2>
              <Box5>
                <Label>Payment Method</Label>
                <Select disabled={loading}
                  value={formData.paymentMethod}
                  onValueChange={(v) =>
                    setFormData((prev) => ({
                      ...prev,
                      paymentMethod: v as PaymentMethod,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Payment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="Card">Card</SelectItem>
                    <SelectItem value="UPI">UPI</SelectItem>
                    <SelectItem value="Fleet">Fleet Card</SelectItem>
                  </SelectContent>
                </Select>
              </Box5>
              <Box5>
                <Label htmlFor="receiptNumber">Receipt Number</Label>
                <Input disabled={loading}
                  id="receiptNumber"
                  placeholder="Receipt / Bill No."
                  value={formData.receiptNumber}
                  onChange={handleChange}
                />
              </Box5>
            </Grid2>

            {/* Notes */}
            <Box5>
              <Label htmlFor="notes">Notes</Label>
              <Textarea disabled={loading}
                id="notes"
                placeholder="Any additional notes..."
                value={formData.notes}
                onChange={handleChange}
                rows={2}
              />
            </Box5>

            <Stack>
              <StyledButton3 variant="outline" asChild>
                <Link href="/admin/diesel-records">Cancel</Link>
              </StyledButton3>
              <StyledButton3
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? (
                  <StyledSpinner size="sm" />
                ) : (
                  <StyledSaveIcon size={16} />
                )}
                {loading ? "Saving..." : "Save Record"}
              </StyledButton3>
            </Stack>
          </StyledCardContent>
        </Card>
      </Grid>
    </Box2>
  );
}
