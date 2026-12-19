#!/usr/bin/env bash
# Build the PDF and DOCX of the resume (two pages, what gets sent) and the CV (everything)
# from Paul_Walko-Resume.tex and Paul_Walko-CV.tex. Add new things to the CV first.
#
# The .docx exists because Workday-style resume parsers read .docx far more
# reliably than PDF; upload whichever the application accepts, preferring .docx.

set -euo pipefail

cd "$(dirname "$0")"

PREAMBLE=resume-docx-preamble.tex

# Install only the tools that are actually missing; a full TeX Live is a big
# download to pull in for no reason. titlesec/enumitem/fullpage come from
# texlive-latex-extra, marvosym from texlive-fonts-recommended.
missing=()
command -v pdflatex &> /dev/null || missing+=(texlive-latex-extra texlive-fonts-recommended)
command -v pandoc   &> /dev/null || missing+=(pandoc)
if [[ ${#missing[@]} -gt 0 ]]; then
    sudo apt-get install -y --no-install-recommends "${missing[@]}"
fi

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

for BASE in Paul_Walko-Resume Paul_Walko-CV; do
    SRC=$BASE.tex

    echo "==> PDF"
    # Twice, so hyperref/fancyhdr settle.
    pdflatex -interaction=nonstopmode "$SRC" > /dev/null
    pdflatex -interaction=nonstopmode "$SRC" > /dev/null
    echo "    $BASE.pdf"

    echo "==> DOCX"
    # Swap the PDF preamble for the docx one, keeping the document body verbatim.
    {
        cat "$PREAMBLE"
        sed -n '/^\\begin{document}/,$p' "$SRC"
    } > "$tmp/$BASE-docx.tex"

    pandoc "$tmp/$BASE-docx.tex" \
        --from=latex \
        --to=docx \
        --output="$BASE.docx"
    echo "    $BASE.docx"
done

echo "==> Extracted text (what a resume parser sees)"
pandoc Paul_Walko-Resume.docx --to=plain --wrap=none | head -12
