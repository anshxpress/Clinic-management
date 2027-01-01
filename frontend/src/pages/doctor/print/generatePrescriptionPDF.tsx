import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type {
  ChiefComplaint,
  AppointmentTest,
  AppointmentMedication,
} from "../../../utils";

/** Loads an image from a URL and returns its base64 data URL */
const loadImageAsBase64 = (url: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = reject;
    img.src = url;
  });
};

/** Capitalizes the first letter of each word in a string */
const capitalizeWords = (str: string | undefined | null): string => {
  if (!str) return "";
  return str.replace(/\b\w/g, (char) => char.toUpperCase());
};

interface PrescriptionPDFOptions {
  complaints?: ChiefComplaint[];
  tests?: AppointmentTest[];
  medications?: AppointmentMedication[];
}

export const generatePrescriptionPDF = async (
  data: import("../../../utils").AppointmentData & {vitals?:string;allergies?:string;advice?:string},
  options?: PrescriptionPDFOptions,
) => {
  const doc = new jsPDF("p", "mm", "a4");

  const BLUE = [0, 102, 204] as [number, number, number];
  const LIGHT_BLUE = [220, 235, 247] as [number, number, number];
  const DARK = [60, 60, 60] as [number, number, number];

  let y = 18;

  // Add logo image
  try {
    const logoBase64 = await loadImageAsBase64(
      "/favicon_io/apple-touch-icon.png",
    );
    doc.addImage(logoBase64, "PNG", 14, 10, 18, 18);
  } catch {
    // Fallback: just show text if image fails
  }

  // Doctor name next to logo
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(...DARK);
  doc.text(capitalizeWords(data?.dr_name || "Dr. Name"), 36, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...DARK);
  doc.text(capitalizeWords(data?.category || ""), 36, y + 5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...DARK);
  doc.text(
    [
      "SH 50, R.P Mishra Road,",
      "Opposite Domino's, Kashipur,",
      "Samastipur",
      "Phone: +91 9117866198",
      "Email: dramardeep@gmail.com",
    ],
    130,
    14,
  );

  y += 12;

  doc.setDrawColor(...BLUE);
  doc.line(14, y, 196, y);
  y += 6;

  doc.setDrawColor(...BLUE);
  doc.roundedRect(14, y, 182, 30, 3, 3);

  doc.setFontSize(10);
  doc.setTextColor(...DARK);

  doc.setFont("helvetica", "bold");
  doc.text(
    `Patient Name: ${capitalizeWords(data?.patient_name || "-")}`,
    18,
    y + 8,
  );
  doc.text(
    `Gender: ${capitalizeWords(data?.patient_gender || "-")}`,
    18,
    y + 16,
  );
  doc.text(
    `Date: ${
      data?.appointment_date
        ? new Date(data.appointment_date).toLocaleDateString("en-IN")
        : "-"
    }`,
    18,
    y + 24,
  );

  doc.setFont("helvetica", "bold");
  doc.text(`Doctor Name: ${capitalizeWords(data?.dr_name || "-")}`, 110, y + 8);
  doc.text(`Category: ${capitalizeWords(data?.category || "-")}`, 110, y + 16);
  doc.text(`Consultation Type: In Clinic`, 110, y + 24);

  y += 40;

  // ─── CHIEF COMPLAINTS ───
  const structuredComplaints = options?.complaints;
  const hasStructuredComplaints =
    structuredComplaints && structuredComplaints.length > 0;
  const hasReason =
    data?.reason && typeof data.reason === "string" && data.reason.trim();

  if (hasStructuredComplaints || hasReason) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...BLUE);
    doc.text("Chief Complaints", 14, y);
    y += 4;

    const complaintsBody = hasStructuredComplaints
      ? structuredComplaints.map((c, i) => [
          i + 1,
          capitalizeWords(c.complaint),
          capitalizeWords(c.duration || "-"),
          capitalizeWords(c.severity || "-"),
          "-",
        ])
      : data.reason
          .split("\n")
          .filter((c: string) => c.trim())
          .map((c: string, i: number) => [
            i + 1,
            capitalizeWords(c.trim()),
            "-",
            "-",
            "-",
          ]);

    autoTable(doc, {
      startY: y + 2,
      head: [["S No.", "Description", "Duration", "Severity", "Remark"]],
      body: complaintsBody,
      theme: "grid",
      styles: {
        fontSize: 9,
        halign: "center",
        textColor: DARK,
      },
      headStyles: {
        fillColor: LIGHT_BLUE,
        textColor: BLUE,
        fontStyle: "bold",
      },
      columnStyles: {
        1: { halign: "left" },
      },
      margin: { left: 14, right: 14 },
    });

    y = (doc as jsPDF & {lastAutoTable:{finalY:number}}).lastAutoTable.finalY + 8;
  }

  // ─── LOCAL EXAMINATION (Tests) ───
  const structuredTests = options?.tests;
  const hasStructuredTests = structuredTests && structuredTests.length > 0;
  const hasTests =
    data?.tests && typeof data.tests === "string" && data.tests.trim();

  if (hasStructuredTests || hasTests) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...BLUE);
    doc.text("Investigations ordered", 14, y);
    y += 4;

    if (hasStructuredTests) {
      autoTable(doc, {
        startY: y + 2,
        head: [["S No.", "Test Name", "Instructions"]],
        body: structuredTests.map((t, i) => [
          i + 1,
          capitalizeWords(t.test_name),
          capitalizeWords(t.instructions || "-"),
        ]),
        theme: "grid",
        styles: { fontSize: 9, halign: "center", textColor: DARK },
        headStyles: {
          fillColor: LIGHT_BLUE,
          textColor: BLUE,
          fontStyle: "bold",
        },
        columnStyles: { 1: { halign: "left" }, 2: { halign: "left" } },
        margin: { left: 14, right: 14 },
      });
      y = (doc as jsPDF & {lastAutoTable:{finalY:number}}).lastAutoTable.finalY + 8;
    } else {
      const examLines: string[] = data.tests
        .split("\n")
        .filter((l: string) => l.trim())
        .map((l: string) => `•  ${capitalizeWords(l.trim())}`);
      const examBoxH = Math.max(16, examLines.length * 6 + 6);

      doc.setDrawColor(...BLUE);
      doc.roundedRect(14, y, 182, examBoxH, 3, 3);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(...DARK);
      doc.text(examLines, 18, y + 8);

      y += examBoxH + 8;
    }
  }

  // ─── DIAGNOSIS ───
  const hasDiagnosis =
    data?.diagnosis &&
    typeof data.diagnosis === "string" &&
    data.diagnosis.trim();

  if (hasDiagnosis) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...BLUE);
    doc.text("Diagnosis", 14, y);
    y += 4;

    autoTable(doc, {
      startY: y + 2,
      body: [[data.diagnosis || ""]],
      theme: "grid",
      styles: { fontSize: 10 },
    });
    y = (doc as jsPDF & {lastAutoTable:{finalY:number}}).lastAutoTable.finalY + 8;
  }

  // ─── PLAN OF MANAGEMENT (Medications) ───
  const structuredMedications = options?.medications;
  const hasStructuredMedications =
    structuredMedications && structuredMedications.length > 0;
  const hasPrescription =
    data?.prescription &&
    typeof data.prescription === "string" &&
    data.prescription.trim();

  if (hasStructuredMedications || hasPrescription) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...BLUE);
    doc.text("Plan Of Management", 14, y);
    y += 4;

    if (hasStructuredMedications) {
      autoTable(doc, {
        startY: y + 2,
        head: [
          [
            "S No.",
            "Medicine",
            "Dosage",
            "Frequency",
            "Duration",
            "Instructions",
          ],
        ],
        body: structuredMedications.map((m, i) => [
          i + 1,
          m.medicine_name,
          m.dosage || "-",
          m.frequency || "-",
          m.duration || "-",
          m.instructions || "-",
        ]),
        theme: "grid",
        styles: { fontSize: 9, halign: "center", textColor: DARK },
        headStyles: {
          fillColor: LIGHT_BLUE,
          textColor: BLUE,
          fontStyle: "bold",
        },
        columnStyles: { 1: { halign: "left" }, 5: { halign: "left" } },
        margin: { left: 14, right: 14 },
      });
      y = (doc as jsPDF & {lastAutoTable:{finalY:number}}).lastAutoTable.finalY + 14;
    } else {
      const planLines: string[] = data.prescription
        .split("\n")
        .filter((l: string) => l.trim())
        .map((l: string) => `•  ${capitalizeWords(l.trim())}`);
      const planBoxH = Math.max(14, planLines.length * 6 + 6);

      doc.setDrawColor(...BLUE);
      doc.roundedRect(14, y, 182, planBoxH, 3, 3);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(...DARK);
      doc.text(planLines, 18, y + 9);

      y += planBoxH + 14;
    }
  }

  const extras = [
    ["Patient ID", String(data.patient_id)],
    ["Vitals", data.vitals],
    ["Allergies", data.allergies],
    ["Advice", data.advice],
    ["Next visit", data.next_visit?.slice(0, 10)],
  ].filter((row) => row[1]);
  autoTable(doc, {
    startY: y + 3,
    body: extras.map(([label,value])=>[label||"",value||""]),
    theme: "plain",
    styles: { fontSize: 9 },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 35 } },
  });
  y = (doc as jsPDF & {lastAutoTable:{finalY:number}}).lastAutoTable.finalY + 12;
  // Handle pagination for signature if needed
  if (y > 260) {
    doc.addPage();
    y = 20;
  }

  doc.setDrawColor(...DARK);
  doc.line(130, y, 190, y);

  doc.setFont("helvetica", "bold");
  doc.setTextColor(...DARK);
  doc.text(capitalizeWords(data?.dr_name || "Doctor Name"), 130, y + 6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(capitalizeWords(data?.category || ""), 130, y + 11);
  doc.text("Doctor Signature", 130, y + 16);

  doc.save(
    `Prescription_${capitalizeWords(data?.patient_name || "Patient")}.pdf`,
  );
};
