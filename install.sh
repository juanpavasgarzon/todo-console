#!/usr/bin/env bash
# install.sh — Install todo CLI
#
# Remote install (client one-liner — no files needed):
#   curl -fsSL https://raw.githubusercontent.com/OWNER/REPO/master/install.sh | bash
#
# Local install (developer, after deno task build):
#   bash install.sh dist/todo-macos-arm64
#
# Uninstall:
#   bash install.sh --uninstall

set -euo pipefail

# ── Config ────────────────────────────────────────────────────────────────────
# UPDATE THIS to your actual GitHub repo before publishing:
GITHUB_REPO="juanpavasgarzon/todo-console"

INSTALL_DIR="$HOME/.local/bin"
REAL_BIN="todo-bin"
WRAPPER="todo"
REAL_PATH="$INSTALL_DIR/$REAL_BIN"
WRAPPER_PATH="$INSTALL_DIR/$WRAPPER"

# ── Colors ────────────────────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
BOLD='\033[1m'
RESET='\033[0m'

# ── Helpers ───────────────────────────────────────────────────────────────────
info()    { echo -e "  ${CYAN}ℹ${RESET} $*"; }
success() { echo -e "  ${GREEN}✓${RESET} $*"; }
warn()    { echo -e "  ${YELLOW}⚠${RESET} $*"; }
fatal()   { echo -e "  ${RED}✗${RESET} $*" >&2; exit 1; }

# ── Uninstall ─────────────────────────────────────────────────────────────────
uninstall() {
  echo -e "\n${BOLD}${CYAN}Uninstalling todo...${RESET}\n"

  if [[ -f "$REAL_PATH" ]]; then
    rm -f "$REAL_PATH"
    success "Removed $REAL_PATH"
  else
    warn "Binary not found at $REAL_PATH (already removed?)"
  fi

  if [[ -f "$WRAPPER_PATH" ]]; then
    rm -f "$WRAPPER_PATH"
    success "Removed $WRAPPER_PATH"
  else
    warn "Wrapper not found at $WRAPPER_PATH (already removed?)"
  fi

  echo -e "\n${GREEN}${BOLD}✓ Uninstalled.${RESET}"
  echo -e "  ${CYAN}Note:${RESET} Your data file (~/.deno-todos.db) was not removed.\n"
  exit 0
}

# ── Detect platform ───────────────────────────────────────────────────────────
detect_platform() {
  local os arch

  os="$(uname -s)"
  arch="$(uname -m)"

  case "$os/$arch" in
    Darwin/arm64)   echo "macos-arm64" ;;
    Darwin/x86_64)  echo "macos-x64"   ;;
    Linux/x86_64)   echo "linux-x64"   ;;
    Linux/aarch64)  echo "linux-arm64" ;;
    *) fatal "Unsupported platform: $os/$arch. Supported: macOS (arm64, x64), Linux (x64, arm64)." ;;
  esac
}

# ── Download ──────────────────────────────────────────────────────────────────
download_binary() {
  local url="$1"
  local dest="$2"

  if command -v curl &>/dev/null; then
    curl -fsSL "$url" -o "$dest"
  elif command -v wget &>/dev/null; then
    wget -qO "$dest" "$url"
  else
    fatal "curl or wget is required to download the binary."
  fi
}

# ── Argument parsing ──────────────────────────────────────────────────────────
LOCAL_BINARY=""

for arg in "$@"; do
  case "$arg" in
    --uninstall | -u) uninstall ;;
    --help | -h)
      echo "Usage:"
      echo "  curl -fsSL https://raw.githubusercontent.com/$GITHUB_REPO/master/install.sh | bash"
      echo "  bash install.sh [<local-binary>] [--uninstall]"
      exit 0
      ;;
    *) LOCAL_BINARY="$arg" ;;
  esac
done

# ── Main ──────────────────────────────────────────────────────────────────────
echo -e "\n${BOLD}${CYAN}todo installer${RESET}\n"

TMP_BINARY=""

if [[ -n "$LOCAL_BINARY" ]]; then
  # Developer mode: install a specific local binary
  if [[ ! -f "$LOCAL_BINARY" ]]; then
    fatal "Binary not found: $LOCAL_BINARY"
  fi
  info "Using local binary: $LOCAL_BINARY"
  TMP_BINARY="$LOCAL_BINARY"

else
  # Client mode: download from GitHub Releases
  PLATFORM="$(detect_platform)"
  BINARY_NAME="todo-$PLATFORM"
  DOWNLOAD_URL="https://github.com/$GITHUB_REPO/releases/latest/download/$BINARY_NAME"

  info "Platform: $PLATFORM"
  info "Downloading from GitHub Releases..."
  echo ""

  TMP_BINARY="$(mktemp)"
  download_binary "$DOWNLOAD_URL" "$TMP_BINARY"
  chmod +x "$TMP_BINARY"
  success "Downloaded $BINARY_NAME"
fi

# ── Install ───────────────────────────────────────────────────────────────────
echo -e "\n${BOLD}Installing to $INSTALL_DIR...${RESET}\n"
mkdir -p "$INSTALL_DIR"

cp "$TMP_BINARY" "$REAL_PATH"
chmod +x "$REAL_PATH"
success "Binary  → $REAL_PATH"

# Clean up temp file if we downloaded it
if [[ -z "$LOCAL_BINARY" && -f "$TMP_BINARY" ]]; then
  rm -f "$TMP_BINARY"
fi

# Uses 'exec env TZ=UTC' — 'exec TZ=UTC' is not portable in POSIX sh.
cat > "$WRAPPER_PATH" << EOF
#!/usr/bin/env sh
# todo wrapper — sets TZ=UTC for consistent date handling
exec env TZ=UTC "$REAL_PATH" "\$@"
EOF
chmod +x "$WRAPPER_PATH"
success "Wrapper → $WRAPPER_PATH"

# ── PATH check ────────────────────────────────────────────────────────────────
echo ""
if echo "$PATH" | tr ':' '\n' | grep -qx "$INSTALL_DIR"; then
  echo -e "${GREEN}${BOLD}✓ Installation complete!${RESET}\n"
  echo -e "  You can now run:\n"
  echo -e "    ${BOLD}todo list${RESET}"
  echo -e "    ${BOLD}todo add \"Fix critical bug\" --priority high${RESET}"
  echo -e "    ${BOLD}todo done 1${RESET}"
  echo -e "    ${BOLD}todo -h${RESET}\n"
else
  echo -e "${YELLOW}${BOLD}⚠ ~/.local/bin is not in your PATH.${RESET}\n"
  echo -e "  Add it and open a new terminal:\n"

  echo -e "  ${BOLD}zsh${RESET} (default on macOS):"
  echo -e "    echo 'export PATH=\"\$HOME/.local/bin:\$PATH\"' >> ~/.zshrc && source ~/.zshrc\n"

  echo -e "  ${BOLD}bash${RESET}:"
  echo -e "    echo 'export PATH=\"\$HOME/.local/bin:\$PATH\"' >> ~/.bashrc && source ~/.bashrc\n"

  echo -e "  Then run: ${BOLD}todo list${RESET}"
fi

echo -e "\n  ${CYAN}Data stored at:${RESET}  ~/.deno-todos.db"
echo -e "  ${CYAN}To uninstall:${RESET}    bash <(curl -fsSL https://raw.githubusercontent.com/$GITHUB_REPO/master/install.sh) --uninstall\n"
