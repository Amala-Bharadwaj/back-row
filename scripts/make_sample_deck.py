"""Generate the sample lecture deck and its fixed version.

    python scripts/make_sample_deck.py

Writes public/samples/lecture.pdf and public/samples/lecture-fixed.pdf.
"""

from pathlib import Path

import matplotlib

matplotlib.use("pdf")
import matplotlib.pyplot as plt
from matplotlib.backends.backend_pdf import PdfPages

plt.rcParams["pdf.fonttype"] = 42
plt.rcParams["font.family"] = "DejaVu Sans"

OUT = Path(__file__).resolve().parent.parent / "public" / "samples"
WIDTH, HEIGHT = 13.333, 7.5
INK = "#1a1a1a"
ACCENT = "#1b64be"


def new_slide(dark=False):
    fig = plt.figure(figsize=(WIDTH, HEIGHT))
    fig.patch.set_facecolor("#111111" if dark else "white")
    return fig


def title(fig, text, size=36, color=INK):
    fig.text(0.06, 0.86, text, fontsize=size, color=color, weight="bold", va="center")
    fig.add_artist(plt.Line2D([0.06, 0.2], [0.79, 0.79], color=ACCENT, linewidth=4))


def footer(fig, n, fixed):
    if fixed:
        fig.text(0.94, 0.05, str(n), fontsize=24, color=INK, ha="right")
    else:
        fig.text(0.06, 0.04, "CS 120 · Data Structures · Week 6", fontsize=10, color="#555555")
        fig.text(0.94, 0.04, str(n), fontsize=10, color="#555555", ha="right")


def bullets(fig, items, size, color=INK, top=0.68, step=0.1):
    for i, item in enumerate(items):
        fig.text(0.08, top - i * step, f"•  {item}", fontsize=size, color=color, va="center")


def slide_title(fixed):
    fig = new_slide()
    fig.text(0.06, 0.58, "Sorting Algorithms", fontsize=60, color=INK, weight="bold")
    fig.add_artist(plt.Line2D([0.06, 0.3], [0.52, 0.52], color=ACCENT, linewidth=6))
    fig.text(0.06, 0.4, "Data Structures · Lecture 6", fontsize=32 if fixed else 28, color=INK)
    if not fixed:
        fig.text(0.06, 0.32, "Slides and code are posted on the course site after class", fontsize=14, color="#666666")
    return fig


def slide_agenda(fixed):
    fig = new_slide()
    title(fig, "Today")
    items = [
        "Why sorting shows up everywhere",
        "Insertion sort, merge sort, quicksort",
        "Measured running times",
        "Choosing an algorithm in practice",
    ]
    bullets(fig, items, 28 if fixed else 24, step=0.12)
    return fig


def slide_chart(fixed):
    fig = new_slide()
    title(fig, "Running time grows very differently")
    n = [1, 2, 4, 8, 16, 32, 64]
    series = {
        "insertion": [0.02, 0.08, 0.31, 1.25, 5.0, 20.1, 80.4],
        "merge": [0.03, 0.06, 0.13, 0.27, 0.57, 1.2, 2.5],
        "quick": [0.02, 0.04, 0.09, 0.19, 0.4, 0.84, 1.8],
    }
    colors = {"insertion": "#c2410c", "merge": ACCENT, "quick": "#0f766e"}
    ax = fig.add_axes([0.1, 0.18, 0.6, 0.54] if fixed else [0.1, 0.14, 0.62, 0.58])
    label_size = 24 if fixed else 8
    for name, ys in series.items():
        ax.plot(n, ys, marker="o", linewidth=3, color=colors[name], label=name)
    ax.set_xscale("log", base=2)
    ax.set_yscale("log")
    ax.set_xlabel("n (thousands of items)", fontsize=24 if fixed else 9, color=INK)
    ax.set_ylabel("seconds", fontsize=24 if fixed else 9, color=INK)
    if fixed:
        ax.set_xticks([1, 8, 64], ["1", "8", "64"])
        ax.set_yticks([0.1, 1, 10], ["0.1", "1", "10"])
        ax.minorticks_off()
    else:
        ax.set_xticks(n, [str(v) for v in n])
    ax.tick_params(labelsize=label_size, colors=INK)
    ax.grid(True, which="major", color="#e5e5e5")
    for spine in ("top", "right"):
        ax.spines[spine].set_visible(False)
    if fixed:
        for name, ys in series.items():
            fig.text(0.73, {"insertion": 0.66, "merge": 0.42, "quick": 0.32}[name], name, fontsize=24, color=INK)
    else:
        ax.legend(fontsize=8, frameon=False)
        fig.text(0.75, 0.6, "Insertion sort is quadratic:", fontsize=14, color=INK)
        fig.text(0.75, 0.55, "doubling n quadruples the time.", fontsize=14, color=INK)
        fig.text(0.75, 0.45, "Merge and quick sort are", fontsize=14, color=INK)
        fig.text(0.75, 0.40, "n log n and stay close.", fontsize=14, color=INK)
    return fig


def slide_table(fixed):
    fig = new_slide()
    title(fig, "Which one should I use?")
    rows = [
        ("", "Average", "Worst", "Extra space", "Stable"),
        ("Insertion", "n²", "n²", "1", "yes"),
        ("Merge", "n log n", "n log n", "n", "yes"),
        ("Quick", "n log n", "n²", "log n", "no"),
        ("Heap", "n log n", "n log n", "1", "no"),
    ]
    if fixed:
        rows = [r[:3] for r in rows]
    size = 28 if fixed else 13
    xs = [0.08, 0.32, 0.54, 0.72, 0.88] if not fixed else [0.08, 0.38, 0.64]
    for i, row in enumerate(rows):
        y = 0.66 - i * (0.11 if fixed else 0.08)
        for x, cell in zip(xs, row):
            fig.text(x, y, cell, fontsize=size, color=INK, weight="bold" if i == 0 else "normal")
    if not fixed:
        fig.text(0.08, 0.2, "Stable: equal keys keep their input order. Extra space excludes the input array.", fontsize=11, color="#555555")
    return fig


def slide_code(fixed):
    fig = new_slide()
    title(fig, "Merge sort")
    if fixed:
        code = [
            "def merge_sort(a):",
            "    if len(a) <= 1:",
            "        return a",
            "    mid = len(a) // 2",
            "    left = merge_sort(a[:mid])",
            "    right = merge_sort(a[mid:])",
            "    return merge(left, right)",
        ]
        size, step = 24, 0.075
    else:
        code = [
            "def merge_sort(a):",
            "    if len(a) <= 1:",
            "        return a",
            "    mid = len(a) // 2",
            "    left = merge_sort(a[:mid])",
            "    right = merge_sort(a[mid:])",
            "    return merge(left, right)",
            "",
            "def merge(left, right):",
            "    out, i, j = [], 0, 0",
            "    while i < len(left) and j < len(right):",
            "        if left[i] <= right[j]:",
            "            out.append(left[i]); i += 1",
            "        else:",
            "            out.append(right[j]); j += 1",
            "    return out + left[i:] + right[j:]",
        ]
        size, step = 14, 0.04
    for i, line in enumerate(code):
        if line:
            fig.text(0.08, 0.7 - i * step, line, fontsize=size, color=INK, family="DejaVu Sans Mono")
    return fig


def slide_takeaways(fixed):
    fig = new_slide()
    title(fig, "Key takeaways")
    items = [
        "Measure before you optimise",
        "n log n beats n² once n is large",
        "Library sorts are hybrids (Timsort)",
        "Stability matters for multi-key sorts",
    ]
    bullets(fig, items, 28 if fixed else 22, color=INK if fixed else "#b4b4b4", step=0.12)
    return fig


def slide_questions(fixed):
    fig = new_slide(dark=True)
    fig.text(0.5, 0.58, "Questions?", fontsize=60, color="white", weight="bold", ha="center")
    fig.text(
        0.5,
        0.4,
        "Office hours: Tuesday 3–5 pm, Room 204",
        fontsize=28 if fixed else 20,
        color="white" if fixed else "#4a4a4a",
        ha="center",
    )
    return fig


SLIDES = [slide_title, slide_agenda, slide_chart, slide_table, slide_code, slide_takeaways, slide_questions]


def build(path, fixed):
    with PdfPages(path) as pdf:
        for n, make in enumerate(SLIDES, start=1):
            fig = make(fixed)
            if n > 1 and make is not slide_questions:
                footer(fig, n, fixed)
            pdf.savefig(fig, facecolor=fig.get_facecolor())
            plt.close(fig)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    build(OUT / "lecture.pdf", fixed=False)
    build(OUT / "lecture-fixed.pdf", fixed=True)
