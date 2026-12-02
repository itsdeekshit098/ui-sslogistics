"use client";

import { FormField } from "@ui/components/formField";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription } from "@ui/components/card";
import { Input } from "@ui/components/input";
import { DatePicker } from "@ui/components/datePicker";
import { todayInIndia } from "@/lib/dateOnly";
import { Textarea } from "@ui/components/textarea";
import { ChevronLeftIcon } from "@ui/icons";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@ui/components/select";
import { Box } from "@ui/components/box";
import { AppAdminTripSheetsNewButton1, AppAdminTripSheetsNewButton2, Box2, Grid, Grid2, Heading2, Paragraph2, Row, Stack, StyledCardContent, StyledSaveIcon } from "./page.styled";

export default function NewTripSheetPage() {
  const [formData, setFormData] = useState({
    date: todayInIndia(),
    vehicle: "",
    driver: "",
    client: "",
  });

  const handleValueChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Box2>
      <Row>
        <AppAdminTripSheetsNewButton1 data-testid="app-admin-trip-sheets-new-button-1" variant="ghost" size="icon" asChild>
          <Link data-testid="app-admin-trip-sheets-new-link-1" href="/admin/trip-sheets" aria-label="Back to trip sheets">
            <ChevronLeftIcon size={16} />
          </Link>
        </AppAdminTripSheetsNewButton1>
        <Box>
          <Heading2 level={1}>
            New Trip Sheet
          </Heading2>
          <Paragraph2>
            Create a new trip assignment for a vehicle and driver.
          </Paragraph2>
        </Box>
      </Row>

      <Grid>
        <Card data-testid="app-admin-trip-sheets-new-card-1">
          <CardHeader>
            <CardTitle>Trip Details</CardTitle>
            <CardDescription>
              Enter the details for the new trip.
            </CardDescription>
          </CardHeader>
          <StyledCardContent>
            <Grid2>
              <FormField label="Date" htmlFor="date">
                {(control) => (
                  <DatePicker {...control} data-testid="app-admin-trip-sheets-new-input-1"
                    today={todayInIndia()}
                    value={formData.date || null}
                    onValueChange={(value) => handleValueChange("date", value ?? "")}
                  />
                )}
              </FormField>
              <FormField label="Time" htmlFor="time">
                {(control) => (
                  <Input {...control} data-testid="app-admin-trip-sheets-new-input-2" type="time" />
                )}
              </FormField>
            </Grid2>

            <FormField label="Vehicle" htmlFor="vehicle">
              {(control) => (
                <Select data-testid="app-admin-trip-sheets-new-select-1"
                  value={formData.vehicle}
                  onValueChange={(value) => handleValueChange("vehicle", value)}
                >
                  <SelectTrigger {...control}>
                    <SelectValue placeholder="Select Vehicle" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AP02AB1234">
                      AP 02 AB 1234 (Bus)
                    </SelectItem>
                    <SelectItem value="AP02CD5678">
                      AP 02 CD 5678 (Car)
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            </FormField>

            <FormField label="Driver" htmlFor="driver">
              {(control) => (
                <Select data-testid="app-admin-trip-sheets-new-select-2"
                  value={formData.driver}
                  onValueChange={(value) => handleValueChange("driver", value)}
                >
                  <SelectTrigger {...control}>
                    <SelectValue placeholder="Select Driver" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ramesh">Ramesh Kumar</SelectItem>
                    <SelectItem value="suresh">Suresh Babu</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </FormField>

            <FormField label="Client / Company" htmlFor="client">
              {(control) => (
                <Select data-testid="app-admin-trip-sheets-new-select-3"
                  value={formData.client}
                  onValueChange={(value) => handleValueChange("client", value)}
                >
                  <SelectTrigger {...control}>
                    <SelectValue placeholder="Select Client" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kia">KIA Motors (Main Plant)</SelectItem>
                    <SelectItem value="mobis">Mobis India</SelectItem>
                    <SelectItem value="sungwoo">Sungwoo Hitech</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </FormField>

            <Grid2>
              <FormField label="Start Location" htmlFor="start-loc">
                {(control) => (
                  <Input {...control} data-testid="app-admin-trip-sheets-new-input-3" placeholder="e.g. Anantapur" />
                )}
              </FormField>
              <FormField label="End Location" htmlFor="end-loc">
                {(control) => (
                  <Input {...control} data-testid="app-admin-trip-sheets-new-input-4" placeholder="e.g. KIA Plant" />
                )}
              </FormField>
            </Grid2>

            <FormField label="Notes / Instructions" htmlFor="notes">
              {(control) => (
                <Textarea {...control}
                  placeholder="Any specific instructions for the driver..."
                />
              )}
            </FormField>

            <Stack>
              <AppAdminTripSheetsNewButton2 data-testid="app-admin-trip-sheets-new-button-2" variant="outline" asChild>
                <Link data-testid="app-admin-trip-sheets-new-link-2" href="/admin/trip-sheets">Cancel</Link>
              </AppAdminTripSheetsNewButton2>
              <AppAdminTripSheetsNewButton2 data-testid="app-admin-trip-sheets-new-button-3">
                <StyledSaveIcon size={16} /> Save Trip Sheet
              </AppAdminTripSheetsNewButton2>
            </Stack>
          </StyledCardContent>
        </Card>
      </Grid>
    </Box2>
  );
}
