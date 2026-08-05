import os
import io
from django.conf import settings
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image as RLImage, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

class ReportService:
    @staticmethod
    def generate_prediction_pdf(record) -> bytes:
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            rightMargin=36,
            leftMargin=36,
            topMargin=36,
            bottomMargin=36
        )

        styles = getSampleStyleSheet()
        
        # Custom Styles
        title_style = ParagraphStyle(
            'DocTitle',
            parent=styles['Heading1'],
            fontName='Helvetica-Bold',
            fontSize=20,
            leading=24,
            textColor=colors.HexColor('#0f172a'),
            alignment=0
        )
        
        subtitle_style = ParagraphStyle(
            'DocSubtitle',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=10,
            leading=14,
            textColor=colors.HexColor('#64748b')
        )
        
        h2_style = ParagraphStyle(
            'SectionHeader',
            parent=styles['Heading2'],
            fontName='Helvetica-Bold',
            fontSize=13,
            leading=16,
            textColor=colors.HexColor('#1e293b'),
            spaceBefore=12,
            spaceAfter=6
        )
        
        body_style = ParagraphStyle(
            'Body',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=9,
            leading=13,
            textColor=colors.HexColor('#334155')
        )

        story = []

        # Header Title
        story.append(Paragraph("SALT IODINE LEVEL ANALYTICAL REPORT", title_style))
        story.append(Paragraph("Automated Colourimetric Analysis using XGBoost & Computer Vision", subtitle_style))
        story.append(Spacer(1, 8))
        story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#0284c7'), spaceAfter=12))

        # Metadata Table
        meta_data = [
            [
                Paragraph(f"<b>Report ID:</b> #{record.id}", body_style),
                Paragraph(f"<b>Date:</b> {record.created_at.strftime('%Y-%m-%d %H:%M:%S UTC')}", body_style)
            ],
            [
                Paragraph(f"<b>User:</b> {record.user.username if record.user else 'Guest User'}", body_style),
                Paragraph(f"<b>Processing Time:</b> {record.processing_time_ms:.1f} ms", body_style)
            ]
        ]
        meta_table = Table(meta_data, colWidths=[270, 270])
        meta_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f8fafc')),
            ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor('#e2e8f0')),
            ('PADDING', (0, 0), (-1, -1), 6),
        ]))
        story.append(meta_table)
        story.append(Spacer(1, 12))

        # Classification Summary Banner
        cls = record.predicted_class
        conf_pct = record.confidence * 100
        
        banner_bg = colors.HexColor('#fef3c7') if cls == 'Low' else (colors.HexColor('#dcfce7') if cls == 'Adequate' else colors.HexColor('#f3e8ff'))
        banner_text_color = colors.HexColor('#92400e') if cls == 'Low' else (colors.HexColor('#166534') if cls == 'Adequate' else colors.HexColor('#6b21a8'))
        
        cls_style = ParagraphStyle(
            'ClsBannerText',
            parent=styles['Heading2'],
            fontName='Helvetica-Bold',
            fontSize=16,
            leading=20,
            textColor=banner_text_color,
            alignment=1
        )
        
        summary_data = [
            [
                Paragraph(f"CLASSIFICATION RESULT: <b>{cls.upper()}</b>", cls_style),
                Paragraph(f"CONFIDENCE SCORE: <b>{conf_pct:.2f}%</b>", cls_style)
            ]
        ]
        summary_table = Table(summary_data, colWidths=[270, 270])
        summary_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), banner_bg),
            ('BOX', (0, 0), (-1, -1), 1, banner_text_color),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('PADDING', (0, 0), (-1, -1), 10),
        ]))
        story.append(summary_table)
        story.append(Spacer(1, 12))

        # Images Comparison
        story.append(Paragraph("Sample Image Pipeline", h2_style))
        img_elements = []
        
        orig_path = record.original_image.path if record.original_image and os.path.exists(record.original_image.path) else None
        proc_path = record.processed_image.path if record.processed_image and os.path.exists(record.processed_image.path) else None

        row_images = []
        if orig_path:
            row_images.append(RLImage(orig_path, width=200, height=200))
        else:
            row_images.append(Paragraph("Original Image Unavailable", body_style))

        if proc_path:
            row_images.append(RLImage(proc_path, width=200, height=200))
        else:
            row_images.append(Paragraph("Processed Image Unavailable", body_style))

        img_table = Table([[row_images[0], row_images[1]]], colWidths=[270, 270])
        img_table.setStyle(TableStyle([
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ]))
        story.append(img_table)
        
        caption_table = Table([[
            Paragraph("<b>Figure 1:</b> Uploaded Raw Image", ParagraphStyle('Cap1', parent=body_style, alignment=1)),
            Paragraph("<b>Figure 2:</b> Preprocessed & CLAHE Enhanced Image", ParagraphStyle('Cap2', parent=body_style, alignment=1))
        ]], colWidths=[270, 270])
        story.append(caption_table)
        story.append(Spacer(1, 12))

        # Probability Distribution Table
        story.append(Paragraph("Class Probabilities", h2_style))
        probs = record.probabilities or {}
        prob_rows = [
            [Paragraph("<b>Class Label</b>", body_style), Paragraph("<b>Probability</b>", body_style), Paragraph("<b>Status</b>", body_style)]
        ]
        for c in ["Low", "Adequate", "Excess"]:
            val = probs.get(c, 0.0)
            status_text = "★ Selected Class" if c == cls else ""
            prob_rows.append([
                Paragraph(c, body_style),
                Paragraph(f"{val*100:.2f}%", body_style),
                Paragraph(status_text, body_style)
            ])
        prob_table = Table(prob_rows, colWidths=[180, 180, 180])
        prob_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#0284c7')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
            ('PADDING', (0, 0), (-1, -1), 5),
        ]))
        story.append(prob_table)
        story.append(Spacer(1, 12))

        # Recommendations & Clinical Interpretation
        story.append(Paragraph("Interpretation & Recommendation", h2_style))
        if cls == "Low":
            interp = "The salt sample displays weak colourimetric reaction intensity, indicating iodine concentration below recommended fortification thresholds (< 15 ppm)."
            recom = "Consider substituting with certified iodized salt meeting WHO standards. Iodine deficiency increases risk of goiter and metabolic disorders."
        elif cls == "Adequate":
            interp = "The salt sample shows optimal colourimetric reaction intensity corresponding to standard iodization levels (15 - 30 ppm)."
            recom = "Salt sample meets public health compliance standards for adequate daily dietary iodine requirements."
        else: # Excess
            interp = "The salt sample exhibits high colourimetric reaction intensity indicating iodine concentration exceeding standard thresholds (> 30 ppm)."
            recom = "Regulate salt consumption to prevent hyperthyroidism or thyroid dysfunction caused by excess iodine intake."

        interp_box = Table([
            [Paragraph("<b>Clinical Interpretation:</b>", body_style)],
            [Paragraph(interp, body_style)],
            [Paragraph("<b>Public Health Recommendation:</b>", body_style)],
            [Paragraph(recom, body_style)]
        ], colWidths=[540])
        interp_box.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f1f5f9')),
            ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor('#94a3b8')),
            ('PADDING', (0, 0), (-1, -1), 6),
        ]))
        story.append(interp_box)
        story.append(Spacer(1, 14))

        # Developer & Institution Footer
        story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor('#cbd5e1'), spaceBefore=8, spaceAfter=8))
        footer_text = Paragraph(
            "<b>Developer:</b> Harish | <b>Project:</b> MCA Capstone | <b>Institution:</b> Dr. M.G.R. Educational and Research Institute",
            ParagraphStyle('Footer', parent=styles['Normal'], fontName='Helvetica', fontSize=8, textColor=colors.HexColor('#64748b'), alignment=1)
        )
        story.append(footer_text)

        doc.build(story)
        pdf_bytes = buffer.getvalue()
        buffer.close()
        return pdf_bytes
