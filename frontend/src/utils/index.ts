export interface DoctorDetails {
    dr_name: string;
    email: string;
    mobile: string;
    gender?: string;
    category?: string;
    description?: string;
}

export interface DashboardStats {
    total: number;
    completed: number;
    pending: number;
    feedbacks: number;
}

export interface Appointment {
    appointment_id?: string;
    doctor_id: string;
    dr_name: string;
    patient_id?: string;
    patient_name: string;
    patient_mobile: string;
    name?: string; // alias for patient_name in some forms
    mobile?: string; // alias for patient_mobile
    reason?: string;
    appointment_date: string;
    appointment_time: string;
    status: string;
    email?: string;
    gender?: string;
    address?: string;
    city?: string;
    cityname?: string;
    city_id?: string;
    dob?: string;
    prescription?: string;
    appointmentCreatedBy?: string;
}

export interface AppointmentResponse {
    data: Appointment[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface Member {
    id: string;
    image: string;
    name: string;
    designation: string;
    department: string;
}

// Chart Data Types
export interface ChartStatusItem {
    status: string;
    count: number;
}

export interface ChartOverviewData {
 totalAppointments?:number;totalRevenue?:number;totalDiscount?:number;[key:string]:number|ChartStatusItem[]|undefined;
    status: ChartStatusItem[];
}

export interface ChartAppointmentItem {
    label: string;
    count: number;
}

export interface ChartRevenueItem {
    date: string;
    amount: number;
}

export interface ChartPeakItem {
    day: string;
    hour: number;
    count: number;
}

// Union type for the chart data state which changes based on 'active' tab
export type ChartData =
    | ChartOverviewData
    | (ChartAppointmentItem | ChartRevenueItem | ChartPeakItem)[];

export type AppointmentStatus =
    | "Booked"
    | "Confirmed"
    | "Completed"
    | "Cancelled"
    | "No show"
    | "Rescheduled";

export interface ChiefComplaint {
    id: number;
    appointment_id: number;
    complaint: string;
    duration: string | null;
    severity: string | null;
    created_at?: string;
}

export interface AppointmentTest {
    id: number;
    appointment_id: number;
    test_name: string;
    instructions: string | null;
    created_at?: string;
}

export interface AppointmentMedication {
    id: number;
    appointment_id: number;
    medicine_name: string;
    dosage: string | null;
    frequency: string | null;
    duration: string | null;
    instructions: string | null;
    created_at?: string;
}

export interface AppointmentData {
    appointment_id: number;
    patient_id: number;
    dr_name: string;
    dr_email: string;
    category: string;
    patient_name: string;
    patient_mobile: string;
    appointment_date: string;
    appointment_time: string;
    reason: string;
    prescription: string;
    status: AppointmentStatus;
    tests: string;
    patient_gender: string;
    patient_dob: Date;
    payment_online: number | null;
    payment_cash: number | null;
    payment_status: string;
    fees: number;
    discount: number;
    discount_given_by: string;
    next_visit: string | null;
    diagnosis?: string;
    uploaded_prescription?: string;
}
