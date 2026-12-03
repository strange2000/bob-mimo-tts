#!/bin/sh
set -eu
cd "$(dirname "$0")/plugin"
rm -f ../releases/bob-mimo-tts.bobplugin
zip -j ../releases/bob-mimo-tts.bobplugin info.json main.js
echo "built: releases/bob-mimo-tts.bobplugin"
