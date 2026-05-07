"""
results_to_excel.py

Converts Auditrax assessment JSON output to Excel for accuracy scoring.

Usage:
    python results_to_excel.py <path_to_json> [--out output.xlsx] [--dataset DS1]

Example:
    python results_to_excel.py assessment-results/org_eval_01_abc123.json --dataset DS1
"""

import json
import sys
import argparse
from pathlib import Path
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

STATUS_COLORS = {
    "compliant":             ("C6EFCE", "276221"),
    "partially_compliant":   ("FFEB9C", "9C6500"),
    "non_compliant":         ("FFC7CE", "9C0006"),
    "insufficient_evidence": ("D9D9D9", "595959"),
}

VALID_STATUSES = {"compliant", "partially_compliant", "non_compliant", "insufficient_evidence"}

CONTROLS_ORDER = [
    "5.1","5.2","5.3","5.4","5.5","5.6","5.7","5.8","5.9","5.10",
    "5.11","5.12","5.13","5.14","5.15","5.16","5.17","5.18","5.19","5.20",
    "5.21","5.22","5.23","5.24","5.25","5.26","5.27","5.28","5.29","5.30",
    "5.31","5.32","5.33","5.34","5.35","5.36","5.37",
    "6.1","6.2","6.3","6.4","6.5","6.6","6.7","6.8",
    "7.1","7.2","7.3","7.4","7.5","7.6","7.7","7.8","7.9","7.10",
    "7.11","7.12","7.13","7.14",
    "8.1","8.2","8.3","8.4","8.5","8.6","8.7","8.8","8.9","8.10",
    "8.11","8.12","8.13","8.14","8.15","8.16","8.17","8.18","8.19","8.20",
    "8.21","8.22","8.23","8.24","8.25","8.26","8.27","8.28","8.29","8.30",
    "8.31","8.32","8.33","8.34",
]


def hdr(ws, row, col, val, bg="1F3864", fg="FFFFFF", sz=10, bold=True):
    c = ws.cell(row=row, column=col, value=val)
    c.font = Font(name="Arial", bold=bold, color=fg, size=sz)
    c.fill = PatternFill("solid", start_color=bg)
    c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    return c


def status_cell(ws, row, col, status):
    status = status or "insufficient_evidence"
    if status not in VALID_STATUSES:
        status = "insufficient_evidence"
    bg, fg = STATUS_COLORS[status]
    c = ws.cell(row=row, column=col, value=status)
    c.font = Font(name="Arial", color=fg, size=10)
    c.fill = PatternFill("solid", start_color=bg)
    c.alignment = Alignment(horizontal="center", vertical="center")
    return c


def borders(ws, r1, r2, c1, c2):
    thin = Side(style="thin", color="BFBFBF")
    b = Border(left=thin, right=thin, top=thin, bottom=thin)
    for row in ws.iter_rows(min_row=r1, max_row=r2, min_col=c1, max_col=c2):
        for cell in row:
            cell.border = b


def load_results(json_path):
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    results = data.get("results", [])
    result_map = {}
    for r in results:
        cid = r.get("controlId") or r.get("control_id")
        status = r.get("status", "insufficient_evidence")
        rationale = r.get("rationale", "")
        evidence = r.get("evidence_used", "")
        result_map[cid] = {
            "status": status,
            "rationale": rationale,
            "evidence_used": evidence,
        }

    return data, result_map


def build_excel(json_path, out_path, dataset_label):
    data, result_map = load_results(json_path)
    org_id = data.get("orgId", "unknown")
    job_id = data.get("jobId", "unknown")
    assessed_at = data.get("assessedAt", "")

    wb = Workbook()

    # ── Sheet 1: Full Results ─────────────────────────────────────────────────
    ws = wb.active
    ws.title = "Assessment Results"
    ws.freeze_panes = "A3"
    ws.row_dimensions[1].height = 40
    ws.row_dimensions[2].height = 28

    ws.merge_cells("A1:F1")
    t = ws["A1"]
    t.value = f"Auditrax Assessment Results | Org: {org_id} | Dataset: {dataset_label} | {assessed_at}"
    t.font = Font(name="Arial", bold=True, size=12, color="FFFFFF")
    t.fill = PatternFill("solid", start_color="1F3864")
    t.alignment = Alignment(horizontal="center", vertical="center")

    for j, h in enumerate(["Control ID", "Control Title (from JSON)", "AI Status", "Rationale", "Evidence Used", "Job ID"], 1):
        hdr(ws, 2, j, h, bg="2E5DA8")

    ws.column_dimensions["A"].width = 12
    ws.column_dimensions["B"].width = 40
    ws.column_dimensions["C"].width = 26
    ws.column_dimensions["D"].width = 50
    ws.column_dimensions["E"].width = 50
    ws.column_dimensions["F"].width = 20

    for r, cid in enumerate(CONTROLS_ORDER, 3):
        ws.row_dimensions[r].height = 20
        result = result_map.get(cid, {})
        status = result.get("status", "insufficient_evidence")
        rationale = result.get("rationale", "No result — control not assessed")
        evidence = result.get("evidence_used", "")

        c1 = ws.cell(row=r, column=1, value=cid)
        c1.font = Font(name="Arial", bold=True, size=10)
        c1.alignment = Alignment(horizontal="center", vertical="center")

        # Try to get title from results
        title = ""
        for res in data.get("results", []):
            if res.get("controlId") == cid or res.get("control_id") == cid:
                title = res.get("controlTitle", res.get("control_title", ""))
                break
        c2 = ws.cell(row=r, column=2, value=title)
        c2.font = Font(name="Arial", size=10)
        c2.alignment = Alignment(vertical="center")

        status_cell(ws, r, 3, status)

        c4 = ws.cell(row=r, column=4, value=rationale)
        c4.font = Font(name="Arial", size=9)
        c4.alignment = Alignment(vertical="center", wrap_text=True)

        c5 = ws.cell(row=r, column=5, value=evidence)
        c5.font = Font(name="Arial", size=9, italic=True, color="595959")
        c5.alignment = Alignment(vertical="center", wrap_text=True)

        c6 = ws.cell(row=r, column=6, value=job_id)
        c6.font = Font(name="Arial", size=9, color="595959")
        c6.alignment = Alignment(horizontal="center", vertical="center")

    borders(ws, 2, 2 + len(CONTROLS_ORDER), 1, 6)

    # ── Sheet 2: Status Summary (flat — for accuracy script) ─────────────────
    ws2 = wb.create_sheet("Status Summary")
    ws2.freeze_panes = "A2"
    ws2.row_dimensions[1].height = 30

    for j, h in enumerate(["Control ID", "AI Status", "Dataset"], 1):
        hdr(ws2, 1, j, h, bg="2E5DA8")

    ws2.column_dimensions["A"].width = 14
    ws2.column_dimensions["B"].width = 28
    ws2.column_dimensions["C"].width = 16

    for r, cid in enumerate(CONTROLS_ORDER, 2):
        result = result_map.get(cid, {})
        status = result.get("status", "insufficient_evidence")
        ws2.row_dimensions[r].height = 18

        c1 = ws2.cell(row=r, column=1, value=cid)
        c1.font = Font(name="Arial", bold=True, size=10)
        c1.alignment = Alignment(horizontal="center", vertical="center")

        status_cell(ws2, r, 2, status)

        c3 = ws2.cell(row=r, column=3, value=dataset_label)
        c3.font = Font(name="Arial", size=10)
        c3.alignment = Alignment(horizontal="center", vertical="center")

    borders(ws2, 1, 1 + len(CONTROLS_ORDER), 1, 3)

    # ── Sheet 3: Distribution ─────────────────────────────────────────────────
    ws3 = wb.create_sheet("Distribution")
    ws3.row_dimensions[1].height = 36

    ws3.merge_cells("A1:C1")
    t3 = ws3["A1"]
    t3.value = f"Status Distribution | {org_id} | {dataset_label}"
    t3.font = Font(name="Arial", bold=True, size=12, color="FFFFFF")
    t3.fill = PatternFill("solid", start_color="1F3864")
    t3.alignment = Alignment(horizontal="center", vertical="center")

    for j, h in enumerate(["Status", "Count", "Percentage"], 1):
        hdr(ws3, 2, j, h, bg="2E5DA8")

    ws3.column_dimensions["A"].width = 28
    ws3.column_dimensions["B"].width = 14
    ws3.column_dimensions["C"].width = 16

    from collections import Counter
    all_statuses = [
        result_map.get(cid, {}).get("status", "insufficient_evidence")
        for cid in CONTROLS_ORDER
    ]
    dist = Counter(all_statuses)

    for r, st in enumerate(["compliant", "partially_compliant", "non_compliant", "insufficient_evidence"], 3):
        ws3.row_dimensions[r].height = 22
        status_cell(ws3, r, 1, st)
        count_cell = ws3.cell(row=r, column=2, value=dist.get(st, 0))
        count_cell.font = Font(name="Arial", size=10)
        count_cell.alignment = Alignment(horizontal="center", vertical="center")
        pct_cell = ws3.cell(row=r, column=3, value=f"={get_column_letter(2)}{r}/SUM(B3:B6)")
        pct_cell.number_format = "0.0%"
        pct_cell.font = Font(name="Arial", size=10)
        pct_cell.alignment = Alignment(horizontal="center", vertical="center")

    total_row = 7
    ws3.row_dimensions[total_row].height = 22
    t_label = ws3.cell(row=total_row, column=1, value="TOTAL")
    t_label.font = Font(name="Arial", bold=True, size=10)
    t_label.alignment = Alignment(horizontal="center", vertical="center")
    t_count = ws3.cell(row=total_row, column=2, value="=SUM(B3:B6)")
    t_count.font = Font(name="Arial", bold=True, size=10)
    t_count.alignment = Alignment(horizontal="center", vertical="center")

    borders(ws3, 2, total_row, 1, 3)

    wb.save(out_path)
    print(f"\n✅ Saved: {out_path}")
    print(f"   Controls assessed: {len(result_map)}/93")
    print(f"   Distribution: " + " | ".join(f"{s}: {n}" for s, n in dist.most_common()))


def compute_accuracy(ai_json_path, ground_truth_path, dataset_col):
    """
    Optional: compute accuracy against ground truth Excel.
    dataset_col: column letter in ground truth sheet where this dataset's statuses are (e.g. 'C', 'D', 'E', 'F', 'G')
    """
    _, result_map = load_results(ai_json_path)

    gt_wb = load_workbook(ground_truth_path, data_only=True)
    gt_ws = gt_wb["Ground Truth"]

    correct = 0
    total = 0
    mismatches = []

    for row in range(3, 3 + len(CONTROLS_ORDER)):
        cid = gt_ws.cell(row=row, column=1).value
        gt_status = gt_ws[f"{dataset_col}{row}"].value
        ai_status = result_map.get(str(cid), {}).get("status", "insufficient_evidence")

        if gt_status and cid:
            total += 1
            if gt_status == ai_status:
                correct += 1
            else:
                mismatches.append((cid, gt_status, ai_status))

    accuracy = correct / total * 100 if total > 0 else 0
    print(f"\n📊 Accuracy: {correct}/{total} = {accuracy:.1f}%")
    if mismatches:
        print(f"\n❌ Mismatches ({len(mismatches)}):")
        for cid, gt, ai in mismatches[:10]:
            print(f"   {cid}: expected={gt}, got={ai}")
        if len(mismatches) > 10:
            print(f"   ... and {len(mismatches)-10} more")
    return accuracy


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Convert Auditrax assessment JSON to Excel")
    parser.add_argument("json_path", help="Path to assessment JSON file")
    parser.add_argument("--out", default=None, help="Output Excel path (default: same name as JSON)")
    parser.add_argument("--dataset", default="DS1", help="Dataset label (e.g. DS1, DS2)")
    parser.add_argument("--ground-truth", default=None, help="Path to ground truth Excel for accuracy scoring")
    parser.add_argument("--gt-col", default="C", help="Column in ground truth sheet for this dataset (e.g. C, D, E)")
    args = parser.parse_args()

    json_path = Path(args.json_path)
    out_path = Path(args.out) if args.out else json_path.with_suffix(".xlsx")

    build_excel(json_path, out_path, args.dataset)

    if args.ground_truth:
        compute_accuracy(json_path, args.ground_truth, args.gt_col)