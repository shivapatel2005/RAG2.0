"""
Document loading: extracts plain text (plus light structure) from every
supported file type. Each loader returns a list of (text, metadata) tuples
so multi-page / multi-sheet documents can carry per-section metadata.
"""
from __future__ import annotations

import csv
import io
import json
import logging
import xml.etree.ElementTree as ET
from pathlib import Path
from typing import Any

from bs4 import BeautifulSoup
from pypdf import PdfReader
from docx import Document as DocxDocument
import openpyxl
import markdown as md_lib

logger = logging.getLogger(__name__)


class LoadedSection:
    """A single extracted unit of text plus metadata, prior to chunking."""

    def __init__(self, text: str, metadata: dict[str, Any]):
        self.text = text
        self.metadata = metadata


def load_pdf(path: Path) -> list[LoadedSection]:
    sections: list[LoadedSection] = []
    reader = PdfReader(str(path))
    for i, page in enumerate(reader.pages):
        text = (page.extract_text() or "").strip()
        if text:
            sections.append(LoadedSection(text, {"page": i + 1}))
    return sections


def load_docx(path: Path) -> list[LoadedSection]:
    sections: list[LoadedSection] = []
    doc = DocxDocument(str(path))

    buffer: list[str] = []
    current_heading = ""

    def flush():
        if buffer:
            joined = "\n".join(buffer).strip()
            if joined:
                sections.append(LoadedSection(joined, {"section": current_heading or "Document"}))
            buffer.clear()

    for para in doc.paragraphs:
        style = para.style.name if para.style else ""
        text = para.text.strip()
        if not text:
            continue
        if style.startswith("Heading") or style == "Title":
            flush()
            current_heading = text
        else:
            buffer.append(text)
    flush()

    for ti, table in enumerate(doc.tables):
        rows = []
        for row in table.rows:
            cells = [c.text.strip() for c in row.cells]
            rows.append(" | ".join(cells))
        table_text = "\n".join(rows)
        if table_text.strip():
            sections.append(LoadedSection(table_text, {"section": f"Table {ti + 1}"}))

    return sections


def load_txt(path: Path) -> list[LoadedSection]:
    text = path.read_text(encoding="utf-8", errors="ignore")
    return [LoadedSection(text, {})] if text.strip() else []


def load_markdown(path: Path) -> list[LoadedSection]:
    raw = path.read_text(encoding="utf-8", errors="ignore")
    # Keep the raw markdown as the chunked text (preserves headings/tables for
    # the splitter), but verify it parses as valid markdown.
    try:
        md_lib.markdown(raw)
    except Exception:
        logger.warning("Markdown parse warning for %s (continuing with raw text)", path)
    return [LoadedSection(raw, {})] if raw.strip() else []


def load_csv(path: Path) -> list[LoadedSection]:
    sections: list[LoadedSection] = []
    with open(path, newline="", encoding="utf-8", errors="ignore") as f:
        reader = csv.reader(f)
        rows = list(reader)
    if not rows:
        return sections
    header = rows[0]
    chunk_rows = []
    for row in rows[1:]:
        line = ", ".join(f"{h}: {v}" for h, v in zip(header, row))
        chunk_rows.append(line)
    # Group every 20 rows into one section to keep chunk counts sane
    group_size = 20
    for i in range(0, len(chunk_rows), group_size):
        group = chunk_rows[i : i + group_size]
        sections.append(LoadedSection("\n".join(group), {"rows": f"{i + 1}-{i + len(group)}"}))
    return sections


def load_excel(path: Path) -> list[LoadedSection]:
    sections: list[LoadedSection] = []
    wb = openpyxl.load_workbook(str(path), data_only=True)
    for sheet in wb.worksheets:
        rows = list(sheet.iter_rows(values_only=True))
        if not rows:
            continue
        header = [str(c) if c is not None else "" for c in rows[0]]
        lines = []
        for row in rows[1:]:
            line = ", ".join(
                f"{h}: {v}" for h, v in zip(header, row) if v is not None and str(v).strip()
            )
            if line:
                lines.append(line)
        group_size = 20
        for i in range(0, len(lines), group_size):
            group = lines[i : i + group_size]
            if group:
                sections.append(
                    LoadedSection("\n".join(group), {"sheet": sheet.title, "rows": f"{i + 1}-{i + len(group)}"})
                )
    return sections


def load_json(path: Path) -> list[LoadedSection]:
    raw = path.read_text(encoding="utf-8", errors="ignore")
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        logger.warning("Invalid JSON in %s; indexing as raw text", path)
        return [LoadedSection(raw, {})] if raw.strip() else []

    sections: list[LoadedSection] = []

    def walk(obj: Any, prefix: str = ""):
        if isinstance(obj, dict):
            for k, v in obj.items():
                new_prefix = f"{prefix}.{k}" if prefix else str(k)
                if isinstance(v, (dict, list)):
                    walk(v, new_prefix)
                else:
                    sections.append(LoadedSection(f"{new_prefix}: {v}", {"path": new_prefix}))
        elif isinstance(obj, list):
            # Render lists of primitives as one block; lists of objects recurse
            if obj and isinstance(obj[0], dict):
                for i, item in enumerate(obj):
                    walk(item, f"{prefix}[{i}]")
            else:
                sections.append(LoadedSection(f"{prefix}: {obj}", {"path": prefix}))

    walk(data)

    # Merge small leaf sections into reasonably sized blocks under the same
    # top-level key, so the chunker isn't handed hundreds of one-line sections.
    merged: dict[str, list[str]] = {}
    for s in sections:
        top_key = s.metadata.get("path", "").split(".")[0].split("[")[0] or "root"
        merged.setdefault(top_key, []).append(s.text)

    result: list[LoadedSection] = []
    for key, lines in merged.items():
        block = "\n".join(lines)
        # Split very large blocks into ~1500 char groups
        for i in range(0, len(block), 1500):
            result.append(LoadedSection(block[i : i + 1500], {"path": key}))
    return result


def load_xml(path: Path) -> list[LoadedSection]:
    raw = path.read_text(encoding="utf-8", errors="ignore")
    try:
        root = ET.fromstring(raw)
    except ET.ParseError:
        logger.warning("Invalid XML in %s; indexing as raw text", path)
        return [LoadedSection(raw, {})] if raw.strip() else []

    lines: list[str] = []

    def walk(el: ET.Element, path_str: str):
        tag = el.tag
        text = (el.text or "").strip()
        attrs = " ".join(f'{k}="{v}"' for k, v in el.attrib.items())
        label = f"{path_str}/{tag}"
        if attrs:
            label += f" [{attrs}]"
        if text:
            lines.append(f"{label}: {text}")
        for child in el:
            walk(child, label)

    walk(root, "")
    text = "\n".join(lines)
    return [LoadedSection(text, {})] if text.strip() else []


def load_html(path: Path) -> list[LoadedSection]:
    raw = path.read_text(encoding="utf-8", errors="ignore")
    soup = BeautifulSoup(raw, "lxml")
    for tag in soup(["script", "style", "noscript"]):
        tag.decompose()
    text = soup.get_text(separator="\n")
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    cleaned = "\n".join(lines)
    return [LoadedSection(cleaned, {})] if cleaned.strip() else []


LOADERS = {
    "pdf": load_pdf,
    "docx": load_docx,
    "txt": load_txt,
    "md": load_markdown,
    "csv": load_csv,
    "xlsx": load_excel,
    "xls": load_excel,
    "json": load_json,
    "xml": load_xml,
    "html": load_html,
    "htm": load_html,
}


def load_document(path: Path) -> list[LoadedSection]:
    """Dispatch to the correct loader based on file extension."""
    ext = path.suffix.lower().lstrip(".")
    loader = LOADERS.get(ext)
    if loader is None:
        raise ValueError(f"No loader registered for file extension '.{ext}'")
    try:
        return loader(path)
    except Exception as exc:
        logger.exception("Failed to load document %s", path)
        raise RuntimeError(f"Failed to parse '{path.name}': {exc}") from exc
