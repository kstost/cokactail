# Windows host

For Windows 10 version 1903 or later and Windows 11, x64. There is no released build: build it as described below, then run the setup EXE or extract the ZIP and run `CokacRemote.exe` in the signed-in desktop session. Neither is code-signed, so Windows SmartScreen warns about them.

Install Tailscale, connect it to the tailnet and enable HTTPS. Set the remote password in the footer of the panel or with `cokacremote password`; remote access is refused until one is set. The native Win32 panel uses the Windows system libraries. The tray menu opens the panel or quits the host. Use the HTTPS address shown in the panel on another tailnet device.

`cokacremote log` shows recent sign-ins and remote sessions. The log is `%ProgramData%\CokacRemote\Logs\access.log`; what it holds is described in [SECURITY.md](../SECURITY.md).

Remote access at the login window and Remote Unlock are macOS features and are not part of this host.

## What has been tested

The build, the unit tests, the TailRTC tests and the HTTP contract tests run on GitHub Actions (`.github/workflows/build-windows.yml`). Screen capture, hardware encoding, sound and input have not been tested in a remote session on a real PC over Tailscale.

## Command-line build

Use PowerShell, CMake 3.24+, Visual Studio 2022 C++ Build Tools with the target architecture and a recent Windows 10/11 SDK. The IDE is optional. The build script verifies downloaded SDKs and headers and writes intermediate files under LocalAppData/CokacRemoteBuild.

```powershell
.\windows\build.ps1 -Architecture x64
```

No MSYS2, MinGW, or FFmpeg toolchain is required - hardware encoding uses native Windows Media Foundation directly with zero third-party DLLs, and media transport uses the in-tree C TailRTC core.

The host advertises hardware H.265 (HEVC Main Level 5.2) alongside H.264 when a low-latency hardware HEVC encoder is verified at startup, and selects the requested or preferred codec at session startup. It samples encoders available on the capture adapter, tests other adapters when the local choices miss the frame deadline, and falls back to H.264 (with software Media Foundation as last resort) when hardware HEVC is unavailable. The browser can receive WASAPI loopback audio via TailOpus (in-tree RFC 6716 CELT encoder). Encoder availability depends on the GPU driver and installed media components. Windows N editions require the appropriate media components. Desktop Duplication provides the main capture path. The optional monitor/window capture fallback uses Windows Graphics Capture interop available from Windows 10 version 1903. In Display, choose a supported physical resolution or match the viewer's pixel dimensions. Windows keeps the current DPI scaling. Restore returns to the original mode, and closing the last viewer restores temporary changes after a three-second grace period. Virtual displays are supported via 1-click guided installation of the open-source Windows Virtual Display Driver (with Cloudflare R2 mirror and SHA-256 verification).

## Tests

Pass `-UnitTests` (or `-Tests`) when building to compile the Windows CTest unit test suite, then run `ctest` from the build directory:

```powershell
.\windows\build.ps1 -Architecture x64 -UnitTests
ctest --test-dir "$env:LOCALAPPDATA\CokacRemoteBuild\build-x64" -C Release --output-on-failure
```

Pass `-HttpTests` to build `cokacremote-http-test.exe` for the raw TCP HTTP contract suite in `tests/windows/test_http_contract.py`.

To run the native Win32 panel UI smoke test in an interactive Windows session, run `tests/gui/windows_ui_smoke.ps1`.
