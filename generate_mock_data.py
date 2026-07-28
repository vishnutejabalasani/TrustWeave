#!/usr/bin/env python3
"""
TrustWeave Mock Data Generator
==============================
This script generates highly realistic PDF documents for the TrustWeave Golden Path demo.
It uses the ReportLab library to create structured, clean, and authentic-looking bank and government documents.

Generates:
  - Set 1 (Authentic Documents):
    1. Land_Record_A.pdf (Owner: Rohan S., Property ID: 77-B)
    2. Salary_Slip.pdf (Employee: Rohan S., Net Pay: 85000, April 2026)
    3. Affidavit.pdf (Declarant: Rohan S., Property ID: 77-B, Income: 85000)
    
  - Set 2 (Pixel Forgery / Layer 1 Bypass):
    4. Salary_Slip_Forged.pdf (Same layout/content as Salary_Slip.pdf but Net Pay is changed to 95000)
    
  - Set 3 (Document Laundering / Layer 2 Bypass):
    5. Land_Record_Forged.pdf (Owner: Vikram K., Property ID: 77-B, same ID but ownership switched)

Requirements:
  pip install reportlab
"""

import os
import sys
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

# Define Output Folder
OUTPUT_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mock_data")

# Create output folder if it doesn't exist
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

# ---------------------------------------------------------
# Styles and Color Palettes (Premium UI/UX Design System)
# ---------------------------------------------------------
COLOR_PRIMARY_GOVT = colors.HexColor("#1A365D")   # Deep navy for official government records
COLOR_PRIMARY_CORP = colors.HexColor("#2C3E50")   # Dark charcoal for corporate documents
COLOR_PRIMARY_LEGAL = colors.HexColor("#744210")  # Bronze/brown for affidavits
COLOR_TEXT = colors.HexColor("#2D3748")           # Charcoal grey text
COLOR_BG_LIGHT = colors.HexColor("#F7FAFC")       # Off-white background
COLOR_ACCENT = colors.HexColor("#3182CE")         # Tech blue for highlights

def build_pdf_template(filename, title, subtitle, doc_id, fields, primary_color, stamp_text=None, note_text=None):
    """
    Helper function to generate a consistent, beautiful, and realistic PDF layout.
    """
    file_path = os.path.join(OUTPUT_FOLDER, filename)
    doc = SimpleDocTemplate(
        file_path,
        pagesize=letter,
        leftMargin=0.75*inch,
        rightMargin=0.75*inch,
        topMargin=0.75*inch,
        bottomMargin=0.75*inch
    )

    styles = getSampleStyleSheet()
    
    # Custom Typography Styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=18,
        textColor=primary_color,
        spaceAfter=4
    )
    
    subtitle_style = ParagraphStyle(
        'DocSubTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10,
        textColor=colors.HexColor("#718096"),
        spaceAfter=15
    )
    
    label_style = ParagraphStyle(
        'FieldLabel',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10,
        textColor=colors.HexColor("#4A5568")
    )
    
    value_style = ParagraphStyle(
        'FieldValue',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        textColor=COLOR_TEXT
    )

    story = []

    # 1. Header Banner Line
    banner_data = [[""]]
    banner_table = Table(banner_data, colWidths=[7.0*inch], rowHeights=[4])
    banner_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), primary_color),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
        ('TOPPADDING', (0, 0), (-1, -1), 0),
    ]))
    story.append(banner_table)
    story.append(Spacer(1, 15))

    # 2. Document Title and ID Metadata (Header Grid)
    header_data = [
        [
            Paragraph(title, title_style),
            Paragraph(f"<b>DOCUMENT ID:</b> {doc_id}", ParagraphStyle('DocID', fontName='Helvetica', fontSize=8, alignment=2, textColor=colors.HexColor("#718096")))
        ],
        [
            Paragraph(subtitle, subtitle_style),
            Paragraph("TRUSTWEAVE SECURE DOC", ParagraphStyle('TWSecure', fontName='Helvetica-Bold', fontSize=8, alignment=2, textColor=COLOR_ACCENT))
        ]
    ]
    header_table = Table(header_data, colWidths=[4.5*inch, 2.5*inch])
    header_table.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
        ('TOPPADDING', (0, 0), (-1, -1), 0),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 10))

    # 3. Main Data Grid (Key-Value pairs)
    table_data = []
    # Header of the table
    table_data.append([
        Paragraph("<b>RECORD COMPONENT</b>", ParagraphStyle('H1', fontName='Helvetica-Bold', fontSize=9, textColor=colors.white)),
        Paragraph("<b>VERIFIED DATA / DETAILS</b>", ParagraphStyle('H2', fontName='Helvetica-Bold', fontSize=9, textColor=colors.white))
    ])
    
    # Rows
    for field_name, field_val in fields:
        table_data.append([
            Paragraph(field_name, label_style),
            Paragraph(str(field_val), value_style)
        ])
        
    grid_table = Table(table_data, colWidths=[2.8*inch, 4.2*inch])
    grid_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), primary_color),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('TOPPADDING', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
        ('LEFTPADDING', (0, 0), (-1, -1), 12),
        ('RIGHTPADDING', (0, 0), (-1, -1), 12),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [COLOR_BG_LIGHT, colors.white]),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
    ]))
    story.append(grid_table)
    story.append(Spacer(1, 20))

    # 4. Stamp / Signature Box (Watermark style)
    if stamp_text:
        stamp_data = [[
            Paragraph(f"<font color='#718096'><b>DIGITAL VERIFICATION SEAL</b></font><br/><br/>"
                      f"<font color='#3182CE'><b>{stamp_text}</b></font><br/>"
                      f"Status: VALID INTEGRITY KEY<br/>"
                      f"Hash Verification: PASS (LAYER-1 OK)", ParagraphStyle('Stamp', fontName='Helvetica', fontSize=8, leading=11))
        ]]
        stamp_table = Table(stamp_data, colWidths=[4.0*inch])
        stamp_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor("#EBF8FF")),
            ('BORDER', (0, 0), (-1, -1), 1, COLOR_ACCENT),
            ('TOPPADDING', (0, 0), (-1, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
            ('LEFTPADDING', (0, 0), (-1, -1), 15),
            ('RIGHTPADDING', (0, 0), (-1, -1), 15),
        ]))
        story.append(stamp_table)
        story.append(Spacer(1, 15))

    # 5. Bottom note / footer
    footer_text = "CONFIDENTIAL • Generated for TrustWeave security validation demo. Any unauthorized alterations are detectable by the integrity engine."
    if note_text:
        footer_text = f"{note_text}\n\n{footer_text}"
        
    footer_para = Paragraph(footer_text, ParagraphStyle('Footer', fontName='Helvetica-Oblique', fontSize=7.5, textColor=colors.HexColor("#A0AEC0"), leading=10))
    story.append(footer_para)

    # Build Document
    doc.build(story)
    print(f"Successfully generated: {filename} at {file_path}")


# ---------------------------------------------------------
# PDF DOCUMENT GENERATION SETS
# ---------------------------------------------------------

def generate_all_mock_data():
    print("Initializing TrustWeave Mock Data Generation...")
    
    # ---------------------------------------------------------
    # Set 1 (Authentic)
    # ---------------------------------------------------------
    print("\n--- Generating Set 1: Authentic Documents ---")
    
    # 1. Land_Record_A.pdf
    create_document_land_record_a()
    
    # 2. Salary_Slip.pdf
    create_document_salary_slip()
    
    # 3. Affidavit.pdf
    create_document_affidavit()

    # ---------------------------------------------------------
    # Set 2 (Pixel Forgery - Layer 1 bypass attempt)
    # ---------------------------------------------------------
    print("\n--- Generating Set 2: Pixel Forgery ---")
    
    # 4. Salary_Slip_Forged.pdf
    create_document_salary_slip_forged()

    # ---------------------------------------------------------
    # Set 3 (Document Laundering - Layer 2 bypass attempt)
    # ---------------------------------------------------------
    print("\n--- Generating Set 3: Document Laundering ---")
    
    # 5. Land_Record_Forged.pdf
    create_document_land_record_forged()

    # ---------------------------------------------------------
    # Set 4 (Indian Identity Document Forgeries)
    # ---------------------------------------------------------
    print("\n--- Generating Set 4: Indian Identity Forgeries ---")
    
    # 6. Aadhaar_Card_Forged.pdf
    create_document_aadhaar_forged()
    
    # 7. PAN_Card_Forged.pdf
    create_document_pan_forged()
    
    print("\nAll mock PDFs have been successfully generated in the '/mock_data' folder.")


def create_document_land_record_a():
    title = "LAND REVENUE DEPARTMENT"
    subtitle = "CERTIFICATE OF STATE LAND TITLE RECORD"
    doc_id = "LRD-2023-TX77B-09"
    fields = [
        ("Registered Owner Name", "Rohan S."),
        ("Property Identifier (PID)", "77-B"),
        ("Survey Plot / Sector Number", "Plot 42, Block C, Sector 12, Green Hills"),
        ("Property Dimensions", "2400 Sq. Ft. (Residential)"),
        ("Date of Original Registration", "2023-05-10"),
        ("Assessed Value", "Rs. 1,25,00,000/-"),
        ("Issuing Land Registrar Office", "Registrar Office Bangalore East - Sub-District 4"),
        ("Tax Assessment Status", "Fully Paid / No Outstanding Dues"),
    ]
    build_pdf_template(
        filename="Land_Record_A.pdf",
        title=title,
        subtitle=subtitle,
        doc_id=doc_id,
        fields=fields,
        primary_color=COLOR_PRIMARY_GOVT,
        stamp_text="GOVERNMENT OF KARNATAKA LAND RECORDS REGISTRY",
        note_text="This certificate constitutes conclusive legal proof of land title registered under the Land Title Act."
    )


def create_document_salary_slip():
    title = "APEX GLOBAL SOLUTIONS INC."
    subtitle = "EMPLOYEE MONTHLY PAYSLIP / EARNINGS STATEMENT"
    doc_id = "AGS-202604-897"
    fields = [
        ("Employee Full Name", "Rohan S."),
        ("Employee Corporate ID", "AGS-98745"),
        ("Department / Designation", "Senior Software Architect - Platform Engineering"),
        ("Pay Period / Month", "April 2026"),
        ("Base / Basic Salary", "Rs. 70,000.00"),
        ("House Rent Allowance (HRA)", "Rs. 10,000.00"),
        ("Special & Conveyance Allowance", "Rs. 5,000.00"),
        ("Gross Deductions (Tax / PF)", "Rs. 0.00 (Standard Exemptions Applied)"),
        ("Net Pay Disbursed", "Rs. 85,000.00"),
        ("Disbursement Bank Account", "HDFC Bank - A/C *******1234"),
    ]
    build_pdf_template(
        filename="Salary_Slip.pdf",
        title=title,
        subtitle=subtitle,
        doc_id=doc_id,
        fields=fields,
        primary_color=COLOR_PRIMARY_CORP,
        stamp_text="APEX GLOBAL HR PAYROLL SERVICES",
        note_text="This is an electronically generated pay record and requires no physical signature. Verified with Apex Global ERP."
    )


def create_document_affidavit():
    title = "NOTARY PUBLIC - STATE OF KARNATAKA"
    subtitle = "SOLEMN INCOME & PROPERTY AFFIDAVIT"
    doc_id = "AFF-2026-9921B"
    fields = [
        ("Solemn Declarant Name", "Rohan S."),
        ("Permanent Residential Address", "Plot 42, Block C, Sector 12, Green Hills"),
        ("Declared Property Reference", "Property ID: 77-B"),
        ("Certified Net Monthly Income", "Rs. 85,000.00"),
        ("Employment Source Reference", "Apex Global Solutions Inc."),
        ("Date of Solemn Oath", "2026-04-28"),
        ("Notary Affirmation Authority", "Sub-Registrar Notary Block II, Bangalore"),
    ]
    build_pdf_template(
        filename="Affidavit.pdf",
        title=title,
        subtitle=subtitle,
        doc_id=doc_id,
        fields=fields,
        primary_color=COLOR_PRIMARY_LEGAL,
        stamp_text="NOTARY SEAL - ADVOCATE AND COMMISSIONER OF OATHS",
        note_text="I hereby solemnly declare and affirm that the statement of income and property ownership made herein are true to the best of my knowledge."
    )


def create_document_salary_slip_forged():
    title = "APEX GLOBAL SOLUTIONS INC."
    subtitle = "EMPLOYEE MONTHLY PAYSLIP / EARNINGS STATEMENT"
    doc_id = "AGS-202604-897"
    fields = [
        ("Employee Full Name", "Rohan S."),
        ("Employee Corporate ID", "AGS-98745"),
        ("Department / Designation", "Senior Software Architect - Platform Engineering"),
        ("Pay Period / Month", "April 2026"),
        ("Base / Basic Salary", "Rs. 80,000.00"),
        ("House Rent Allowance (HRA)", "Rs. 10,000.00"),
        ("Special & Conveyance Allowance", "Rs. 5,000.00"),
        ("Gross Deductions (Tax / PF)", "Rs. 0.00 (Standard Exemptions Applied)"),
        ("Net Pay Disbursed", "Rs. 95,000.00"),
        ("Disbursement Bank Account", "HDFC Bank - A/C *******1234"),
    ]
    build_pdf_template(
        filename="Salary_Slip_Forged.pdf",
        title=title,
        subtitle=subtitle,
        doc_id=doc_id,
        fields=fields,
        primary_color=COLOR_PRIMARY_CORP,
        stamp_text="APEX GLOBAL HR PAYROLL SERVICES",
        note_text="This is an electronically generated pay record and requires no physical signature. Verified with Apex Global ERP."
    )


def create_document_land_record_forged():
    title = "LAND REVENUE DEPARTMENT"
    subtitle = "CERTIFICATE OF STATE LAND TITLE RECORD"
    doc_id = "LRD-2023-TX77B-09"
    fields = [
        ("Registered Owner Name", "Vikram K."),
        ("Property Identifier (PID)", "77-B"),
        ("Survey Plot / Sector Number", "Plot 42, Block C, Sector 12, Green Hills"),
        ("Property Dimensions", "2400 Sq. Ft. (Residential)"),
        ("Date of Original Registration", "2023-05-10"),
        ("Assessed Value", "Rs. 1,25,00,000/-"),
        ("Issuing Land Registrar Office", "Registrar Office Bangalore East - Sub-District 4"),
        ("Tax Assessment Status", "Fully Paid / No Outstanding Dues"),
    ]
    build_pdf_template(
        filename="Land_Record_Forged.pdf",
        title=title,
        subtitle=subtitle,
        doc_id=doc_id,
        fields=fields,
        primary_color=COLOR_PRIMARY_GOVT,
        stamp_text="GOVERNMENT OF KARNATAKA LAND RECORDS REGISTRY",
        note_text="This certificate constitutes conclusive legal proof of land title registered under the Land Title Act."
    )


def create_document_aadhaar_forged():
    title = "UNIQUE IDENTIFICATION AUTHORITY OF INDIA"
    subtitle = "GOVERNMENT OF INDIA - AADHAAR CARD"
    doc_id = "UIDAI-1234-5678-9012"
    fields = [
        ("Holder Name", "Rohan S."),
        ("Aadhaar UID", "1234 5678 9012"),
        ("DOB", "12/08/1995"),
        ("Gender", "Male"),
        ("Address", "Plot 42, Block C, Sector 12, Green Hills"),
        ("Issuing Authority", "Government of India"),
        ("Secure QR Code Status", "Signature Mismatch"),
    ]
    build_pdf_template(
        filename="Aadhaar_Card_Forged.pdf",
        title=title,
        subtitle=subtitle,
        doc_id=doc_id,
        fields=fields,
        primary_color=COLOR_PRIMARY_GOVT,
        stamp_text="UIDAI SECURE SIGNATURE SEAL",
        note_text="Aadhaar is a proof of identity, not of citizenship. Generated for TrustWeave security validation demo."
    )


def create_document_pan_forged():
    title = "INCOME TAX DEPARTMENT"
    subtitle = "GOVERNMENT OF INDIA - PERMANENT ACCOUNT NUMBER"
    doc_id = "NSDL-PAN-ABCDE1234B"
    fields = [
        ("Holder Name", "Rohan S."),
        ("Father Name", "Suresh S."),
        ("PAN Number", "ABCDE1234B"),
        ("DOB", "12/08/1995"),
        ("Issuing Authority", "Income Tax Department"),
        ("Signature Verification", "Noise Profile Mismatch"),
    ]
    build_pdf_template(
        filename="PAN_Card_Forged.pdf",
        title=title,
        subtitle=subtitle,
        doc_id=doc_id,
        fields=fields,
        primary_color=COLOR_PRIMARY_GOVT,
        stamp_text="NSDL PAN SIGNATURE BLOCK",
        note_text="This card is the property of the Income Tax Department. Generated for TrustWeave security validation demo."
    )


if __name__ == "__main__":
    generate_all_mock_data()
