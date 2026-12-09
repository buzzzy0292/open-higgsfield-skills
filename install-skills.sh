#!/usr/bin/env bash
# Instala en Claude Code, con un solo comando:
#   1. Este pack (open-higgsfield-skills, 37 skills) + ojos-de-gemini
#   2. Las skills de video usadas en el promo NA ABOGADOS, bajadas de sus repos oficiales:
#      Remotion, HyperFrames, video-shotcraft, GSAP y Cinetic
#   3. Extras: google-genai y librosa (Python) y el motor ClaudeAnimationBase (p5.js + p5.brush)
#
# Uso:
#   curl -fsSL https://raw.githubusercontent.com/buzzzy0292/open-higgsfield-skills/claude/wizardly-goldberg-by25jl/install-skills.sh | bash
#
# Instalar las skills NO necesita GPU. Las skills de este pack que generan imagen o video
# necesitan un servidor ComfyUI con GPU solo cuando se ejecutan (ver la skill google-colab-runner).
set -euo pipefail

DEST="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}"
BRANCH="${BRANCH:-claude/wizardly-goldberg-by25jl}"

need() { command -v "$1" >/dev/null 2>&1 || { echo "Falta $1. Instálalo desde: $2" >&2; exit 1; }; }
need git "https://git-scm.com/downloads"
need node "https://nodejs.org (versión 22 o más nueva)"
need npx "https://nodejs.org (viene con Node.js)"

mkdir -p "$DEST"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT

echo "==> 1/3 open-higgsfield-skills + ojos-de-gemini"
git clone -q --depth 1 -b "$BRANCH" https://github.com/buzzzy0292/open-higgsfield-skills.git "$TMP/ohs"
n=0
for d in "$TMP/ohs/skills"/*/; do
  name="$(basename "$d")"; rm -rf "${DEST:?}/$name"; cp -R "$d" "$DEST/$name"; n=$((n + 1))
done
echo "    $n skills copiadas a $DEST"

echo "==> 2/3 skills de video (repos oficiales)"
for repo in remotion-dev/skills heygen-com/hyperframes Vincentwei1021/video-shotcraft greensock/gsap-skills Leonxlnx/cinetic; do
  echo "    $repo"
  npx -y skills add "$repo" -g -a claude-code -y >/dev/null 2>&1 || echo "    Aviso: no se pudo instalar $repo (vuelve a correr el script)" >&2
done

echo "==> 3/3 extras"
if command -v python3 >/dev/null 2>&1; then
  python3 -m pip install --user -q google-genai librosa 2>/dev/null \
    || python3 -m pip install --user -q --break-system-packages google-genai librosa 2>/dev/null \
    || echo "    Aviso: instala a mano: python3 -m pip install google-genai librosa" >&2
else
  echo "    Aviso: no hay python3; ojos-de-gemini lo necesita (https://www.python.org)" >&2
fi
if [ ! -d "$HOME/ClaudeAnimationBase" ]; then
  git clone -q --depth 1 https://github.com/JohnHeibel/ClaudeAnimationBase.git "$HOME/ClaudeAnimationBase" \
    && echo "    ClaudeAnimationBase en $HOME/ClaudeAnimationBase"
fi

echo
echo "Listo: $(ls -1 "$DEST" | wc -l | tr -d ' ') skills en $DEST"
echo "Reinicia Claude Code para que las cargue."
echo "ojos-de-gemini necesita tu clave de Gemini en la variable GEMINI_API_KEY (https://aistudio.google.com/apikey)."
