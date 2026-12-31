#!/bin/zsh
cd "${0:A:h}/.." || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
echo 'Keep this window open while testing Packwell. Press Control-C to stop.'
npm run dev:ai
