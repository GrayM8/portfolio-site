#!/usr/bin/env bash
# Build the resume with Tectonic.
#   resume/out/Gray_Marshall_Resume.pdf  - full version (includes private.tex if present); use this for applications
#   resume/out/resume-public.pdf         - public version (never includes private.tex)
# The site no longer serves the resume, so nothing is copied into public/. resume/out/ is git-ignored.
set -euo pipefail
cd "$(dirname "$0")"
TECTONIC="${TECTONIC:-$(command -v tectonic 2>/dev/null || echo "${LOCALAPPDATA:-$HOME/AppData/Local}/Programs/tectonic/tectonic.exe")}"
mkdir -p out
"$TECTONIC" --chatter minimal -o out resume.tex
mv -f out/resume.pdf out/Gray_Marshall_Resume.pdf
"$TECTONIC" --chatter minimal -o out resume-public.tex
# pdftotext emits one form feed per page
pages() { pdftotext "$1" - 2>/dev/null | tr -cd '\f' | wc -c | tr -d ' '; }
echo "full:   out/Gray_Marshall_Resume.pdf ($(pages out/Gray_Marshall_Resume.pdf) page(s))"
echo "public: out/resume-public.pdf ($(pages out/resume-public.pdf) page(s))"
