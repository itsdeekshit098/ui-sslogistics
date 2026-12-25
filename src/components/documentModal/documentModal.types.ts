import { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";

export interface DocumentModalProps {
    isOpen: boolean;
    onClose: () => void;
    vehicle: Vehicle | null;
    onUpdate: (documentType?: string, newUrl?: string | null) => void;
    /**
     * One paper only (its `*_url` key, e.g. "insurance_url"): the sheet a
     * phone opens from a vehicle's Papers tile. Without it, all six.
     */
    only?: string;
    /** With `only`: open a paper already on file at its upload, not at the file (Renew). */
    upload?: boolean;
}
