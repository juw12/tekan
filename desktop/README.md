# Tekan for Windows and Mac

A small native window around the live site (https://juw12.github.io/tekan/): Microsoft Edge WebView2 on Windows, the system
WebKit on macOS, both through [pywebview](https://pywebview.flowrl.com/). The window keeps its own browser data
(what you saved in it), so it is all still there the next time Tekan opens. Because it loads the live
site, every push to `main` reaches the installed app on its next start; only a change to this folder needs a new build.

| File | What it is |
| --- | --- |
| `tekan_app.py` | the program: one window, remembers its size, a second start brings the open window forward |
| `shell.json` | the shell's version (bump it when this folder changes) |
| `build.py` | builds the app for the system it runs on |
| `tekan.spec`, `tekan.iss` | PyInstaller recipe, Windows installer (Inno Setup 6, per user, no admin rights) |
| `smoke_test.py` | opens the built app and checks its window shows Tekan, and with `--offline` that it shows the offline page when nothing answers |
| `offline.html` | shown when the window itself could not load the site (no connection and no saved copy) |

```
python -m pip install pyinstaller pillow pywebview
python desktop/build.py
python desktop/smoke_test.py --built --local-site
python desktop/smoke_test.py --built --offline
```

The window always opens the site itself and decides what is shown: its engine has the system's proxy and
certificates, and the copy an earlier visit saved. Version 1.0.0 asked the site with a request of its own first
and showed the offline page when that failed; on a company network (8 Dec 2026) the request failed although the
window could load the site. The checks now make that request fail on purpose in every run.

`.github/workflows/desktop.yml` does the same on Windows, an Apple-chip Mac and an Intel Mac, installs and uninstalls
the Windows setup, and publishes the files that passed to the
[desktop release](https://github.com/juw12/tekan/releases/tag/desktop). The download links never change.
