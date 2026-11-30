import { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";

export interface DocumentModalProps {
    isOpen: boolean;
    onClose: () => void;
    vehicle: Vehicle | null;
    onUpdate: (documentType?: string, newUrl?: string | null) => void;
}
