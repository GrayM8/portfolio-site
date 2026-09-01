#!/usr/bin/env bash
# Build the resume with Tectonic.
#   resume/out/Gray_Marshall_Resume.pdf  - full version (includes private.tex if present); use this for applications
#   public/Gray_Marshall_Resume.pdf       - public version served by the site (never includes private.tex)
set -euo pipefail
cd "$(dirname "$0")"
TECTONIC="${TECTONIC:-$(command -v tectonic 2>/dev/null || echo "${LOCALAPPDATA:-$HOME/AppData/Local}/Programs/tectonic/tectonic.exe")}"
mkdir -p out
"$TECTONIC" --chatter minimal -o out resume.tex
mv -f out/resume.pdf out/Gray_Marshall_Resume.pdf
"$TECTONIC" --chatter minimal -o out resume-public.tex
cp -f out/resume-public.pdf ../public/Gray_Marshall_Resume.pdf
# pdftotext emits one form feed per page
pages() { pdftotext "$1" - 2>/dev/null | tr -cd '\f' | wc -c | tr -d ' '; }
echo "full:   out/Gray_Marshall_Resume.pdf ($(pages out/Gray_Marshall_Resume.pdf) page(s))"
echo "public: ../public/Gray_Marshall_Resume.pdf ($(pages ../public/Gray_Marshall_Resume.pdf) page(s))"
