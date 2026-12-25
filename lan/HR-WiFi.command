#!/bin/sh
cd "$(dirname "$0")" || exit 1
case "$(uname -m)" in
  arm64) exec ./bin/HR-Mac-AppleSilicon ;;
  x86_64) exec ./bin/HR-Mac-Intel ;;
  *) printf '%s\n' '请直接使用浏览器打开 HR-Simulator.html' ;;
esac
